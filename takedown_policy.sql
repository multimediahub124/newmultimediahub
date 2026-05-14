DROP POLICY IF EXISTS "Users update own releases" ON public.releases;
CREATE POLICY "Users update own releases" ON public.releases FOR UPDATE USING (auth.uid() = user_id);
