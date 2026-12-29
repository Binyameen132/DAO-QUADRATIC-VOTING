-- Migration 4: Row Level Security (RLS) Policies

-- Helper function to check admin role without recursive RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voter_eligibility ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voter_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voting_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. Profiles
CREATE POLICY "Authenticated users can read profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Users can update own non-privileged profile fields"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND is_eligible = (SELECT p.is_eligible FROM public.profiles p WHERE p.id = auth.uid())
  );

-- 2. Proposals
CREATE POLICY "Authenticated users can view non-draft or own proposals"
  ON public.proposals FOR SELECT
  TO authenticated
  USING (status <> 'Draft' OR created_by = auth.uid() OR public.is_admin());

CREATE POLICY "Admins can insert proposals"
  ON public.proposals FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin() AND created_by = auth.uid());

CREATE POLICY "Admins can update proposals"
  ON public.proposals FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete proposals"
  ON public.proposals FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 3. Proposal Options
CREATE POLICY "Authenticated users can view options for accessible proposals"
  ON public.proposal_options FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.proposals p
      WHERE p.id = proposal_id
        AND (p.status <> 'Draft' OR p.created_by = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Admins can manage proposal options"
  ON public.proposal_options FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. Voter Eligibility (read own, no self-elevation)
CREATE POLICY "Users can view own eligibility"
  ON public.voter_eligibility FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- 5. Voter Credits (read own, no self-modification)
CREATE POLICY "Users can view own credits"
  ON public.voter_credits FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- 6. Voting Records (read own; inserts reserved for Edge Function service_role in Prompt 4)
CREATE POLICY "Users can view own voting records"
  ON public.voting_records FOR SELECT
  TO authenticated
  USING (voter_id = auth.uid() OR public.is_admin());

-- 7. Audit Logs (read-only for authenticated users; inserts reserved for trusted server operations)
CREATE POLICY "Authenticated users can view audit logs"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (TRUE);
