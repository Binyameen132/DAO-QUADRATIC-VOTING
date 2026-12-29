-- Migration 6: Per-proposal credits, Admin eligibility approval, and Proposal close/finalize support

-- 1. Add credit_budget to proposals
ALTER TABLE public.proposals
  ADD COLUMN IF NOT EXISTS credit_budget INTEGER NOT NULL DEFAULT 100 CHECK (credit_budget > 0);

-- 2. Per-proposal voter_credits table
CREATE TABLE IF NOT EXISTS public.proposal_voter_credits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  total_credits INTEGER NOT NULL CHECK (total_credits >= 0),
  used_credits INTEGER NOT NULL DEFAULT 0 CHECK (used_credits >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_proposal_credits UNIQUE (user_id, proposal_id),
  CONSTRAINT proposal_voter_credits_within_budget CHECK (used_credits <= total_credits)
);

ALTER TABLE public.proposal_voter_credits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own proposal credits"
  ON public.proposal_voter_credits FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- Backfill existing voting_records into proposal_voter_credits (if within budget)
INSERT INTO public.proposal_voter_credits (user_id, proposal_id, total_credits, used_credits)
SELECT
  vr.voter_id,
  vr.proposal_id,
  p.credit_budget,
  SUM(vr.credit_cost)::INTEGER
FROM public.voting_records vr
JOIN public.proposals p ON p.id = vr.proposal_id
GROUP BY vr.voter_id, vr.proposal_id, p.credit_budget
HAVING SUM(vr.credit_cost) <= p.credit_budget
ON CONFLICT (user_id, proposal_id) DO NOTHING;

-- 3. Update submit_quadratic_vote RPC to use proposal_voter_credits per (user_id, proposal_id)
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
  SELECT response_payload INTO v_existing
  FROM public.vote_idempotency
  WHERE request_id = p_request_id AND voter_id = p_voter_id;

  IF v_existing IS NOT NULL THEN
    RETURN v_existing;
  END IF;

  SELECT is_eligible INTO v_eligible
  FROM public.voter_eligibility
  WHERE user_id = p_voter_id;

  IF COALESCE(v_eligible, FALSE) = FALSE THEN
    RAISE EXCEPTION 'Voter is not eligible to vote';
  END IF;

  -- Lock proposal row to serialize against concurrent close/finalize
  SELECT * INTO v_proposal
  FROM public.proposals
  WHERE id = p_proposal_id
  FOR SHARE;

  IF v_proposal IS NULL THEN
    RAISE EXCEPTION 'Proposal not found';
  END IF;

  IF v_proposal.status <> 'Active' THEN
    RAISE EXCEPTION 'Proposal is not active for voting';
  END IF;

  IF NOW() < v_proposal.start_at OR NOW() > v_proposal.end_at THEN
    RAISE EXCEPTION 'Voting window is closed for this proposal';
  END IF;

  -- Ensure per-proposal credit row exists and lock it
  INSERT INTO public.proposal_voter_credits (user_id, proposal_id, total_credits, used_credits)
  VALUES (p_voter_id, p_proposal_id, v_proposal.credit_budget, 0)
  ON CONFLICT (user_id, proposal_id) DO NOTHING;

  SELECT * INTO v_credits
  FROM public.proposal_voter_credits
  WHERE user_id = p_voter_id AND proposal_id = p_proposal_id
  FOR UPDATE;

  IF EXISTS (
    SELECT 1 FROM public.voting_records
    WHERE proposal_id = p_proposal_id AND voter_id = p_voter_id
  ) THEN
    RAISE EXCEPTION 'You have already voted on this proposal';
  END IF;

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

  IF (v_credits.used_credits + v_total_cost) > v_credits.total_credits THEN
    RAISE EXCEPTION 'Insufficient voting credits for this proposal';
  END IF;

  UPDATE public.proposal_voter_credits
  SET used_credits = used_credits + v_total_cost, updated_at = NOW()
  WHERE id = v_credits.id;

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
