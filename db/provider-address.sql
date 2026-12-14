BEGIN;
ALTER TABLE public.cgp_providers
  ADD COLUMN IF NOT EXISTS address varchar,
  ADD COLUMN IF NOT EXISTS show_address boolean DEFAULT false;
ALTER TABLE public._cgp_providers_v
  ADD COLUMN IF NOT EXISTS version_address varchar,
  ADD COLUMN IF NOT EXISTS version_show_address boolean DEFAULT false;
COMMIT;
