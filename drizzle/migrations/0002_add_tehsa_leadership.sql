CREATE TABLE public.leaders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 full_name text NOT NULL,
 position text NOT NULL,
 photo_path text NOT NULL,
 active boolean NOT NULL DEFAULT true,
 sort_order integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.leaders TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.leaders TO authenticated;
GRANT ALL ON public.leaders TO service_role;
ALTER TABLE public.leaders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public active leaders" ON public.leaders FOR SELECT TO anon USING (active);
CREATE POLICY "Active leaders or admin read" ON public.leaders FOR SELECT TO authenticated USING (active OR (select public.is_admin((select auth.uid()))));
CREATE POLICY "Admins create leaders" ON public.leaders FOR INSERT TO authenticated WITH CHECK ((select public.is_admin((select auth.uid()))));
CREATE POLICY "Admins update leaders" ON public.leaders FOR UPDATE TO authenticated USING ((select public.is_admin((select auth.uid())))) WITH CHECK ((select public.is_admin((select auth.uid()))));
CREATE POLICY "Admins delete leaders" ON public.leaders FOR DELETE TO authenticated USING ((select public.is_admin((select auth.uid()))));
CREATE INDEX leaders_display_idx ON public.leaders (active, sort_order, id);
CREATE TRIGGER leaders_updated_at BEFORE UPDATE ON public.leaders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE POLICY "Published leadership photos" ON storage.objects FOR SELECT TO anon USING (bucket_id = 'leadership' AND EXISTS (SELECT 1 FROM public.leaders WHERE photo_path = storage.objects.name AND active));
CREATE POLICY "Leadership photos or admin read" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'leadership' AND ((select public.is_admin((select auth.uid()))) OR EXISTS (SELECT 1 FROM public.leaders WHERE photo_path = storage.objects.name AND active)));
CREATE POLICY "Admins upload leadership photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'leadership' AND (select public.is_admin((select auth.uid()))));
CREATE POLICY "Admins delete leadership photos" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'leadership' AND (select public.is_admin((select auth.uid()))));