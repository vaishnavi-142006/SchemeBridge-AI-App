CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  age integer NOT NULL DEFAULT 18 CHECK (age BETWEEN 5 AND 100),
  gender text NOT NULL DEFAULT 'female' CHECK (gender IN ('female', 'male', 'other')),
  state text NOT NULL DEFAULT 'Karnataka',
  category text NOT NULL DEFAULT 'General' CHECK (category IN ('General', 'SC', 'ST', 'OBC', 'EWS', 'Minority')),
  annual_income integer NOT NULL DEFAULT 0 CHECK (annual_income >= 0),
  level text NOT NULL DEFAULT 'undergraduate' CHECK (level IN ('school', 'pre-matric', 'post-matric', 'diploma', 'undergraduate', 'postgraduate', 'phd')),
  marks_percent numeric(5,2) NOT NULL DEFAULT 0 CHECK (marks_percent BETWEEN 0 AND 100),
  disability boolean NOT NULL DEFAULT false,
  minority boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can read their own profile"
ON public.profiles FOR SELECT TO authenticated
USING (id = (select auth.uid()));

CREATE POLICY "Students can create their own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (id = (select auth.uid()));

CREATE POLICY "Students can update their own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (id = (select auth.uid()))
WITH CHECK (id = (select auth.uid()));

CREATE TABLE public.saved_schemes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  scheme_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, scheme_id)
);

GRANT SELECT, INSERT, DELETE ON public.saved_schemes TO authenticated;
GRANT ALL ON public.saved_schemes TO service_role;
ALTER TABLE public.saved_schemes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can read their own reminders"
ON public.saved_schemes FOR SELECT TO authenticated
USING (user_id = (select auth.uid()));

CREATE POLICY "Students can create their own reminders"
ON public.saved_schemes FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Students can delete their own reminders"
ON public.saved_schemes FOR DELETE TO authenticated
USING (user_id = (select auth.uid()));

CREATE TABLE public.scheme_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  scheme_id text NOT NULL,
  document_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, scheme_id, document_name)
);

GRANT SELECT, INSERT, DELETE ON public.scheme_documents TO authenticated;
GRANT ALL ON public.scheme_documents TO service_role;
ALTER TABLE public.scheme_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can read their own document checks"
ON public.scheme_documents FOR SELECT TO authenticated
USING (user_id = (select auth.uid()));

CREATE POLICY "Students can create their own document checks"
ON public.scheme_documents FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Students can delete their own document checks"
ON public.scheme_documents FOR DELETE TO authenticated
USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.profiles (id, name)
SELECT id, COALESCE(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name', '')
FROM auth.users
ON CONFLICT (id) DO NOTHING;