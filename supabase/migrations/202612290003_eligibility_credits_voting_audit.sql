-- Migration 3: Voter Eligibility, Voter Credits, Voting Records, and Audit Logs

CREATE TABLE IF NOT EXISTS public.voter_eligibility (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_eligible BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'Pending' CHECK (verification_status IN ('Pending', 'Verified', 'Rejected')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.voter_credits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  total_credits INTEGER NOT NULL DEFAULT 100 CHECK (total_credits >= 0),
  used_credits INTEGER NOT NULL DEFAULT 0 CHECK (used_credits >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT voter_credits_within_budget CHECK (used_credits <= total_credits)
);

DROP TRIGGER IF EXISTS set_voter_credits_updated_at ON public.voter_credits;
CREATE TRIGGER set_voter_credits_updated_at
  BEFORE UPDATE ON public.voter_credits
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.voting_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  voter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  option_id UUID NOT NULL REFERENCES public.proposal_options(id) ON DELETE RESTRICT,
  vote_count INTEGER NOT NULL CHECK (vote_count > 0),
  credit_cost INTEGER NOT NULL CHECK (credit_cost = vote_count * vote_count),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_voter_proposal_option UNIQUE (proposal_id, voter_id, option_id)
);

CREATE INDEX IF NOT EXISTS idx_voting_records_proposal ON public.voting_records(proposal_id);
CREATE INDEX IF NOT EXISTS idx_voting_records_voter ON public.voting_records(voter_id);

DROP TRIGGER IF EXISTS set_voting_records_updated_at ON public.voting_records;
CREATE TRIGGER set_voting_records_updated_at
  BEFORE UPDATE ON public.voting_records
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);

-- Extend handle_new_user to also initialize voter_eligibility & voter_credits
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_username TEXT;
BEGIN
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', '');
  v_username := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data->>'username', '')), '');

  INSERT INTO public.profiles (id, full_name, username, role, is_eligible)
  VALUES (NEW.id, v_full_name, v_username, 'voter', FALSE)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.voter_eligibility (user_id, is_eligible, verification_status)
  VALUES (NEW.id, FALSE, 'Pending')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.voter_credits (user_id, total_credits, used_credits)
  VALUES (NEW.id, 100, 0)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;
