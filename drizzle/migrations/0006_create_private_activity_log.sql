CREATE TABLE public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  actor_email text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  summary text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.activity_logs TO authenticated;
GRANT ALL ON public.activity_logs TO service_role;

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_top_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM (
      SELECT user_id
      FROM public.user_roles
      WHERE role = 'admin'
      ORDER BY created_at ASC, id ASC
      LIMIT 1
    ) AS top_admin
    WHERE top_admin.user_id = _user_id
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_top_admin(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_top_admin(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.write_activity_log(
  _actor_id uuid,
  _action text,
  _entity_type text,
  _entity_id text,
  _summary text,
  _details jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_actor_email text;
BEGIN
  IF _actor_id IS NOT NULL THEN
    SELECT email INTO v_actor_email FROM auth.users WHERE id = _actor_id;
  END IF;

  INSERT INTO public.activity_logs (
    actor_id, actor_email, action, entity_type, entity_id, summary, details
  ) VALUES (
    _actor_id, v_actor_email, _action, _entity_type, _entity_id, _summary, COALESCE(_details, '{}'::jsonb)
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.write_activity_log(uuid, text, text, text, text, jsonb) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.log_role_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_role public.app_role;
  v_target_id uuid;
  v_target_email text;
  v_action text;
  v_summary text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_role := NEW.role;
    v_target_id := NEW.user_id;
    v_action := 'access.granted';
  ELSE
    v_role := OLD.role;
    v_target_id := OLD.user_id;
    v_action := 'access.revoked';
  END IF;

  IF v_role NOT IN ('author', 'activity_viewer') THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
  END IF;

  SELECT email INTO v_target_email FROM auth.users WHERE id = v_target_id;
  v_summary := CASE
    WHEN v_role = 'author' AND TG_OP = 'INSERT' THEN 'Author access granted'
    WHEN v_role = 'author' THEN 'Author access revoked'
    WHEN TG_OP = 'INSERT' THEN 'Activity log access granted'
    ELSE 'Activity log access revoked'
  END;

  PERFORM public.write_activity_log(
    auth.uid(), v_action, 'account_access', v_target_id::text, v_summary,
    jsonb_build_object('role', v_role, 'target_user_id', v_target_id, 'target_email', v_target_email)
  );

  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_site_settings_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_changed jsonb;
BEGIN
  SELECT COALESCE(jsonb_agg(n.key ORDER BY n.key), '[]'::jsonb)
  INTO v_changed
  FROM jsonb_each(to_jsonb(NEW)) AS n(key, value)
  WHERE n.key <> 'updated_at'
    AND n.value IS DISTINCT FROM (to_jsonb(OLD) -> n.key);

  IF v_changed <> '[]'::jsonb THEN
    PERFORM public.write_activity_log(
      auth.uid(), 'site.updated', 'site_settings', NEW.id::text, 'Site settings updated',
      jsonb_build_object('changed_fields', v_changed)
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_journal_entry_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_changed jsonb;
  v_action text;
  v_summary text;
  v_entry_id uuid;
  v_title text;
  v_slug text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'journal.created';
    v_summary := 'Journal entry created';
    v_entry_id := NEW.id;
    v_title := NEW.title;
    v_slug := NEW.slug;
    v_changed := '[]'::jsonb;
  ELSIF TG_OP = 'UPDATE' THEN
    SELECT COALESCE(jsonb_agg(n.key ORDER BY n.key), '[]'::jsonb)
    INTO v_changed
    FROM jsonb_each(to_jsonb(NEW)) AS n(key, value)
    WHERE n.key <> 'updated_at'
      AND n.value IS DISTINCT FROM (to_jsonb(OLD) -> n.key);
    IF v_changed = '[]'::jsonb THEN RETURN NEW; END IF;
    v_action := 'journal.updated';
    v_summary := 'Journal entry updated';
    v_entry_id := NEW.id;
    v_title := NEW.title;
    v_slug := NEW.slug;
  ELSE
    v_action := 'journal.deleted';
    v_summary := 'Journal entry deleted';
    v_entry_id := OLD.id;
    v_title := OLD.title;
    v_slug := OLD.slug;
    v_changed := '[]'::jsonb;
  END IF;

  PERFORM public.write_activity_log(
    auth.uid(), v_action, 'journal_entry', v_entry_id::text, v_summary,
    jsonb_build_object('title', v_title, 'slug', v_slug, 'changed_fields', v_changed)
  );

  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.log_role_activity() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_site_settings_activity() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_journal_entry_activity() FROM public, anon, authenticated;

CREATE POLICY "Top admin and activity viewers read activity"
ON public.activity_logs FOR SELECT TO authenticated
USING (
  (SELECT public.is_top_admin((SELECT auth.uid())))
  OR (SELECT public.has_role((SELECT auth.uid()), 'activity_viewer'))
);

CREATE POLICY "Admins can grant author roles"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (
  role = 'author'
  AND (SELECT public.has_role((SELECT auth.uid()), 'admin'))
);

CREATE POLICY "Top admin can grant author roles"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (
  role = 'admins'
  AND (SELECT public.has_role((SELECT auth.uid()), 'admin'))
);

CREATE POLICY "Top admin can grant activity viewer roles"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (
  role = 'activity_viewer'
  AND (SELECT public.is_top_admin((SELECT auth.uid())))
);

CREATE POLICY "Admins can revoke author roles"
ON public.user_roles FOR DELETE TO authenticated
USING (
  role = 'author'
  AND (SELECT public.has_role((SELECT auth.uid()), 'admin'))
);

CREATE POLICY "Top admin can revoke activity viewer roles"
ON public.user_roles FOR DELETE TO authenticated
USING (
  role = 'activity_viewer'
  AND (SELECT public.is_top_admin((SELECT auth.uid())))
);

CREATE TRIGGER user_roles_activity_trigger
AFTER INSERT OR DELETE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.log_role_activity();

CREATE TRIGGER site_settings_activity_trigger
AFTER UPDATE ON public.site_settings
FOR EACH ROW EXECUTE FUNCTION public.log_site_settings_activity();

CREATE TRIGGER journal_entries_activity_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.journal_entries
FOR EACH ROW EXECUTE FUNCTION public.log_journal_entry_activity();

CREATE INDEX activity_logs_created_at_idx ON public.activity_logs (created_at DESC);
CREATE INDEX activity_logs_actor_id_idx ON public.activity_logs (actor_id);
