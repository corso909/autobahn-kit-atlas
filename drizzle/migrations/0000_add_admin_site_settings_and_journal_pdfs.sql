CREATE TABLE public.site_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  site_name text NOT NULL DEFAULT 'BoostGeek',
  tagline text NOT NULL DEFAULT 'Independent European auto specialists.',
  logo_path text,
  hero_path text,
  accent_color text NOT NULL DEFAULT '#e10600' CHECK (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  default_theme text NOT NULL DEFAULT 'system' CHECK (default_theme IN ('light', 'dark', 'system')),
  home_eyebrow text NOT NULL DEFAULT 'European auto specialists',
  home_title text NOT NULL DEFAULT 'Obsessed with German engineering.',
  home_description text NOT NULL DEFAULT 'BoostGeek is the independent shop for European performance — factory-level service, honest diagnostics, and dyno-proven tuning for the cars we love as much as you do.',
  primary_cta_label text NOT NULL DEFAULT 'Explore services',
  secondary_cta_label text NOT NULL DEFAULT 'Read the blog',
  cta_title text NOT NULL DEFAULT 'Your RS deserves a specialist.',
  cta_button_label text NOT NULL DEFAULT 'See the services',
  contact_phone text NOT NULL DEFAULT '',
  contact_email text NOT NULL DEFAULT '',
  contact_address text NOT NULL DEFAULT '',
  contact_hours text NOT NULL DEFAULT '',
  footer_text text NOT NULL DEFAULT 'Independent European auto specialists. Factory-level service, honest diagnostics, and dyno-proven performance for Audi, Porsche, and every German marque.',
  services jsonb NOT NULL DEFAULT '[]'::jsonb,
  info_categories jsonb NOT NULL DEFAULT '[]'::jsonb,
  also_in_shop jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Site settings are publicly readable" ON public.site_settings FOR SELECT TO public USING (true);
CREATE POLICY "Admins can create site settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update site settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER set_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.journal_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_path text NOT NULL UNIQUE,
  file_size bigint NOT NULL CHECK (file_size > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.journal_attachments TO anon;
GRANT SELECT, INSERT, DELETE ON public.journal_attachments TO authenticated;
GRANT ALL ON public.journal_attachments TO service_role;
ALTER TABLE public.journal_attachments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Journal attachments are publicly readable" ON public.journal_attachments FOR SELECT TO public USING (true);
CREATE POLICY "Authors can attach PDFs to their entries" ON public.journal_attachments FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.journal_entries WHERE id = entry_id AND (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));
CREATE POLICY "Authors can remove attachments from their entries" ON public.journal_attachments FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.journal_entries WHERE id = entry_id AND (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));

CREATE POLICY "Anyone can read journal PDFs" ON storage.objects FOR SELECT TO public USING (bucket_id = 'journal-documents');
CREATE POLICY "Authors can upload journal PDFs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'journal-documents' AND (storage.foldername(name))[1] = auth.uid()::text AND (public.has_role(auth.uid(), 'author') OR public.has_role(auth.uid(), 'admin')));
CREATE POLICY "Authors can remove their journal PDFs" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'journal-documents' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin')));

CREATE POLICY "Anyone can read site assets" ON storage.objects FOR SELECT TO public USING (bucket_id = 'site-assets');
CREATE POLICY "Admins can upload site assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update site assets" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin')) WITH CHECK (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete site assets" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'));