CREATE TYPE public.app_role AS ENUM ('admin', 'author');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can read their own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins can read all roles"
ON public.user_roles FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  car text,
  category text NOT NULL DEFAULT 'Journal',
  summary text,
  body text NOT NULL DEFAULT '',
  thumbnail_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX journal_entries_created_at_idx ON public.journal_entries (created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_entries TO authenticated;
GRANT SELECT ON public.journal_entries TO anon;
GRANT ALL ON public.journal_entries TO service_role;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Journal entries are publicly readable"
ON public.journal_entries FOR SELECT
USING (true);

CREATE POLICY "Authorized authors can create entries"
ON public.journal_entries FOR INSERT TO authenticated
WITH CHECK (
  author_id = auth.uid()
  AND (public.has_role(auth.uid(), 'author') OR public.has_role(auth.uid(), 'admin'))
);

CREATE POLICY "Authors can update their own entries"
ON public.journal_entries FOR UPDATE TO authenticated
USING (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
WITH CHECK (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Authors can delete their own entries"
ON public.journal_entries FOR DELETE TO authenticated
USING (author_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER journal_entries_set_updated_at
BEFORE UPDATE ON public.journal_entries
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "Journal images are viewable by everyone"
ON storage.objects FOR SELECT
USING (bucket_id = 'journal-images');

CREATE POLICY "Authorized authors can upload journal images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'journal-images'
  AND (public.has_role(auth.uid(), 'author') OR public.has_role(auth.uid(), 'admin'))
);

CREATE POLICY "Authorized authors can delete journal images"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'journal-images'
  AND (public.has_role(auth.uid(), 'author') OR public.has_role(auth.uid(), 'admin'))
);