DROP POLICY IF EXISTS "Journal images are viewable by everyone" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read journal PDFs" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read site assets" ON storage.objects;

CREATE POLICY "Visitors view published journal images" ON storage.objects FOR SELECT TO anon
USING (bucket_id = 'journal-images' AND EXISTS (SELECT 1 FROM public.journal_entries e WHERE e.thumbnail_path = storage.objects.name));
CREATE POLICY "Members view published journal images, authors all" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'journal-images' AND (
  EXISTS (SELECT 1 FROM public.journal_entries e WHERE e.thumbnail_path = storage.objects.name)
  OR (select public.has_role((select auth.uid()), 'author')) OR (select public.has_role((select auth.uid()), 'admin'))));

CREATE POLICY "Visitors view attached journal PDFs" ON storage.objects FOR SELECT TO anon
USING (bucket_id = 'journal-documents' AND EXISTS (SELECT 1 FROM public.journal_attachments a WHERE a.file_path = storage.objects.name));
CREATE POLICY "Members view attached PDFs, owners their own" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'journal-documents' AND (
  EXISTS (SELECT 1 FROM public.journal_attachments a WHERE a.file_path = storage.objects.name)
  OR (storage.foldername(name))[1] = (select auth.uid())::text
  OR (select public.has_role((select auth.uid()), 'admin'))));

CREATE POLICY "Visitors view site assets in use" ON storage.objects FOR SELECT TO anon
USING (bucket_id = 'site-assets' AND (
  EXISTS (SELECT 1 FROM public.site_settings s WHERE s.logo_path = storage.objects.name OR s.hero_path = storage.objects.name
    OR EXISTS (SELECT 1 FROM jsonb_each(s.page_content) p WHERE p.value->>'image_path' = storage.objects.name))
  OR EXISTS (SELECT 1 FROM public.kits k WHERE k.thumbnail_path = storage.objects.name AND k.is_published)));
CREATE POLICY "Members view site assets in use, admins all" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'site-assets' AND (
  EXISTS (SELECT 1 FROM public.site_settings s WHERE s.logo_path = storage.objects.name OR s.hero_path = storage.objects.name
    OR EXISTS (SELECT 1 FROM jsonb_each(s.page_content) p WHERE p.value->>'image_path' = storage.objects.name))
  OR EXISTS (SELECT 1 FROM public.kits k WHERE k.thumbnail_path = storage.objects.name AND k.is_published)
  OR (select public.has_role((select auth.uid()), 'admin'))));

DROP POLICY IF EXISTS "Site settings are publicly readable" ON public.site_settings;
CREATE POLICY "The site settings record is publicly readable" ON public.site_settings FOR SELECT TO anon, authenticated USING (id = true);

DROP POLICY IF EXISTS "Journal attachments are publicly readable" ON public.journal_attachments;
CREATE POLICY "Attachments of journal posts are publicly readable" ON public.journal_attachments FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.journal_entries e WHERE e.id = journal_attachments.entry_id));