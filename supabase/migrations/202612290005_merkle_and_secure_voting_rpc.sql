-- Migration 5: Merkle Batches, Merkle Leaves, Idempotency, and Atomic Voting RPC

CREATE TABLE IF NOT EXISTS public.merkle_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  merkle_root TEXT NOT NULL,
  leaf_count INTEGER NOT NULL CHECK (leaf_count >= 0),
  algorithm_version TEXT NOT NULL DEFAULT 'sha256-merkle-v1',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Finalized', 'Invalidated')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finalized_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_merkle_batches_proposal ON public.merkle_batches(proposal_id);

CREATE TABLE IF NOT EXISTS public.merkle_leaves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES public.merkle_batches(id) ON DELETE CASCADE,
  voting_record_id UUID NOT NULL REFERENCES public.voting_records(id) ON DELETE CASCADE,
  leaf_index INTEGER NOT NULL CHECK (leaf_index >= 0),
  leaf_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_batch_leaf_index UNIQUE (batch_id, leaf_index),
  CONSTRAINT unique_batch_voting_record UNIQUE (batch_id, voting_record_id)
);

CREATE INDEX IF NOT EXISTS idx_merkle_leaves_batch ON public.merkle_leaves(batch_id);
CREATE INDEX IF NOT EXISTS idx_merkle_leaves_record ON public.merkle_leaves(voting_record_id);

CREATE TABLE IF NOT EXISTS public.vote_idempotency (
  request_id UUID PRIMARY KEY,
  voter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  response_payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.merkle_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.merkle_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vote_idempotency ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view merkle batches"
  ON public.merkle_batches FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Authenticated users can view merkle leaves"
  ON public.merkle_leaves FOR SELECT
  TO authenticated
  USING (TRUE);

-- Atomic, race-condition-safe quadratic voting RPC (called only by service_role Edge Function)
CREATE OR REPLACE FUNCTION public.submit_quadratic_vote(
  p_request_id UUID,
  p_voter_id UUID,
  p_proposal_id UUID,
  p_allocations JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing JSONB;
  v_proposal RECORD;
  v_eligible BOOLEAN;
  v_credits RECORD;
  v_item JSONB;
  v_option_id UUID;
  v_vote_count INTEGER;
  v_cost INTEGER;
  v_total_cost INTEGER := 0;
  v_inserted_ids UUID[] := ARRAY[]::UUID[];
  v_record_id UUID;
  v_result JSONB;
BEGIN
  -- 1. Idempotency check
  SELECT response_payload INTO v_existing
  FROM public.vote_idempotency
  WHERE request_id = p_request_id AND voter_id = p_voter_id;

  IF v_existing IS NOT NULL THEN
    RETURN v_existing;
  END IF;

  -- 2. Lock voter_credits row to prevent concurrent race conditions
  SELECT * INTO v_credits
  FROM public.voter_credits
  WHERE user_id = p_voter_id
  FOR UPDATE;

  IF v_credits IS NULL THEN
    RAISE EXCEPTION 'Voter credit record not found';
  END IF;

  -- 3. Check eligibility
  SELECT is_eligible INTO v_eligible
  FROM public.voter_eligibility
  WHERE user_id = p_voter_id;

  IF COALESCE(v_eligible, FALSE) = FALSE THEN
    RAISE EXCEPTION 'Voter is not eligible to vote';
  END IF;

  -- 4. Validate proposal is Active and within voting window
  SELECT * INTO v_proposal
  FROM public.proposals
  WHERE id = p_proposal_id;

  IF v_proposal IS NULL THEN
    RAISE EXCEPTION 'Proposal not found';
  END IF;

  IF v_proposal.status <> 'Active' THEN
    RAISE EXCEPTION 'Proposal is not active for voting';
  END IF;

  IF NOW() < v_proposal.start_at OR NOW() > v_proposal.end_at THEN
    RAISE EXCEPTION 'Voting window is closed for this proposal';
  END IF;

  -- 5. Prevent duplicate vote on the same proposal
  IF EXISTS (
    SELECT 1 FROM public.voting_records
    WHERE proposal_id = p_proposal_id AND voter_id = p_voter_id
  ) THEN
    RAISE EXCEPTION 'You have already voted on this proposal';
  END IF;

  -- 6. Validate allocations & compute quadratic cost server-side
  IF p_allocations IS NULL OR jsonb_typeof(p_allocations) <> 'array' OR jsonb_array_length(p_allocations) = 0 THEN
    RAISE EXCEPTION 'At least one vote allocation is required';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_allocations)
  LOOP
    v_option_id := (v_item->>'option_id')::UUID;
    v_vote_count := (v_item->>'vote_count')::INTEGER;

    IF v_vote_count IS NULL OR v_vote_count <= 0 THEN
      RAISE EXCEPTION 'Vote count must be a positive integer';
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM public.proposal_options
      WHERE id = v_option_id AND proposal_id = p_proposal_id
    ) THEN
      RAISE EXCEPTION 'Invalid option_id for this proposal';
    END IF;

    v_cost := v_vote_count * v_vote_count;
    v_total_cost := v_total_cost + v_cost;

    INSERT INTO public.voting_records (proposal_id, voter_id, option_id, vote_count, credit_cost)
    VALUES (p_proposal_id, p_voter_id, v_option_id, v_vote_count, v_cost)
    RETURNING id INTO v_record_id;

    v_inserted_ids := array_append(v_inserted_ids, v_record_id);
  END LOOP;

  -- 7. Enforce credit budget
  IF (v_credits.used_credits + v_total_cost) > v_credits.total_credits THEN
    RAISE EXCEPTION 'Insufficient voting credits';
  END IF;

  UPDATE public.voter_credits
  SET used_credits = used_credits + v_total_cost
  WHERE user_id = p_voter_id;

  -- 8. Audit log
  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    p_voter_id,
    'VOTE_SUBMITTED',
    'proposal',
    p_proposal_id,
    jsonb_build_object(
      'total_cost', v_total_cost,
      'record_ids', v_inserted_ids,
      'request_id', p_request_id
    )
  );

  v_result := jsonb_build_object(
    'success', TRUE,
    'proposal_id', p_proposal_id,
    'total_cost', v_total_cost,
    'remaining_credits', v_credits.total_credits - (v_credits.used_credits + v_total_cost),
    'record_ids', v_inserted_ids,
    'submitted_at', NOW()
  );

  INSERT INTO public.vote_idempotency (request_id, voter_id, proposal_id, response_payload)
  VALUES (p_request_id, p_voter_id, p_proposal_id, v_result);

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_quadratic_vote(UUID, UUID, UUID, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_quadratic_vote(UUID, UUID, UUID, JSONB) TO service_role;
