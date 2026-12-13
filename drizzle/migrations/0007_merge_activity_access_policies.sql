DROP POLICY "Admins can grant author roles" ON public.user_roles;
DROP POLICY "Top admin can grant activity viewer roles" ON public.user_roles;
CREATE POLICY "Admins manage author and activity viewer grants"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (
  (role = 'author' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')))
  OR (role = 'activity_viewer' AND (SELECT public.is_top_admin((SELECT auth.uid()))))
);

DROP POLICY "Admins can revoke author roles" ON public.user_roles;
DROP POLICY "Top admin can revoke activity viewer roles" ON public.user_roles;
CREATE POLICY "Admins manage author and activity viewer revocations"
ON public.user_roles FOR DELETE TO authenticated
USING (
  (role = 'author' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')))
  OR (role = 'activity_viewer' AND (SELECT public.is_top_admin((SELECT auth.uid()))))
);