-- One private SafePaw pet profile per signed-in user.
CREATE TABLE IF NOT EXISTS public.pet_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  profile_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.pet_profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.pet_profiles TO authenticated;

DROP POLICY IF EXISTS "Users can view their own pet profile" ON public.pet_profiles;
CREATE POLICY "Users can view their own pet profile"
  ON public.pet_profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own pet profile" ON public.pet_profiles;
CREATE POLICY "Users can create their own pet profile"
  ON public.pet_profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own pet profile" ON public.pet_profiles;
CREATE POLICY "Users can update their own pet profile"
  ON public.pet_profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
