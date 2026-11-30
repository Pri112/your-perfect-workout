DROP POLICY IF EXISTS "Anyone can view equipment" ON public.equipment;
REVOKE SELECT ON public.equipment FROM anon;
CREATE POLICY "Signed-in users can view equipment" ON public.equipment FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);