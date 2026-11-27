-- Allow each account to own multiple private pet profiles.
ALTER TABLE public.pet_profiles ADD COLUMN IF NOT EXISTS id uuid;
UPDATE public.pet_profiles SET id = gen_random_uuid() WHERE id IS NULL;
ALTER TABLE public.pet_profiles ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.pet_profiles ALTER COLUMN id SET NOT NULL;
ALTER TABLE public.pet_profiles DROP CONSTRAINT IF EXISTS pet_profiles_pkey;
ALTER TABLE public.pet_profiles ADD CONSTRAINT pet_profiles_pkey PRIMARY KEY (id);

GRANT DELETE ON public.pet_profiles TO authenticated;
DROP POLICY IF EXISTS "Users can delete their own pet profiles" ON public.pet_profiles;
CREATE POLICY "Users can delete their own pet profiles"
  ON public.pet_profiles FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
