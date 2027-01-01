-- Security hardening: feedback is private by default.
-- The previous authenticated-users policy exposed every submission to any signed-in user.
DROP POLICY IF EXISTS "Authenticated users can read feedback" ON public.feedback;
DROP POLICY IF EXISTS "Anyone can read feedback" ON public.feedback;
CREATE POLICY "No client feedback reads" ON public.feedback
  FOR SELECT TO anon, authenticated USING (false);
