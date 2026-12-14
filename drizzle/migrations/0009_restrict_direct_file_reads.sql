DROP POLICY "Visitors view published journal images" ON storage.objects;
DROP POLICY "Visitors view attached journal PDFs" ON storage.objects;
DROP POLICY "Visitors view site assets in use" ON storage.objects;
ALTER POLICY "Members view published journal images, authors all" ON storage.objects USING (bucket_id='journal-images' AND (owner_id=(SELECT auth.uid())::text OR (SELECT public.has_role((SELECT auth.uid()),'admin'))));
ALTER POLICY "Members view attached PDFs, owners their own" ON storage.objects USING (bucket_id='journal-documents' AND (owner_id=(SELECT auth.uid())::text OR (SELECT public.has_role((SELECT auth.uid()),'admin'))));
ALTER POLICY "Members view site assets in use, admins all" ON storage.objects USING (bucket_id='site-assets' AND (SELECT public.has_role((SELECT auth.uid()),'admin')));
ALTER POLICY "Authorized authors can delete journal images" ON storage.objects USING (bucket_id='journal-images' AND ((owner_id=(SELECT auth.uid())::text AND (SELECT public.has_role((SELECT auth.uid()),'author'))) OR (SELECT public.has_role((SELECT auth.uid()),'admin'))));