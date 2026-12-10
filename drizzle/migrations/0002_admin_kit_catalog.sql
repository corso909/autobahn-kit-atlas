CREATE TABLE public.kits (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL,
 fitment text NOT NULL DEFAULT '',
 description text NOT NULL DEFAULT '',
 thumbnail_path text,
 price_cents integer CHECK(price_cents > 0),
 currency text NOT NULL DEFAULT 'USD' CHECK(currency IN ('USD','CAD','EUR','GBP')),
 available boolean NOT NULL DEFAULT true,
 is_published boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.kits TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kits TO authenticated;
GRANT ALL ON public.kits TO service_role;
ALTER TABLE public.kits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors read published kits" ON public.kits FOR SELECT TO anon USING (is_published);
CREATE POLICY "Members read published kits and admins read drafts" ON public.kits FOR SELECT TO authenticated USING (is_published OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins create kits" ON public.kits FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins edit kits" ON public.kits FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins remove kits" ON public.kits FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX kits_published_created_idx ON public.kits(is_published, created_at DESC);
CREATE TRIGGER set_kits_updated_at BEFORE UPDATE ON public.kits FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
INSERT INTO public.kits(title, fitment) VALUES ('Front mount intake kit', 'CLS550 / CLS63');
