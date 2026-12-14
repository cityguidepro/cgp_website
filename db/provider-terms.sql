BEGIN;
ALTER TABLE public.cgp_providers
  ADD COLUMN IF NOT EXISTS suitable_for varchar,
  ADD COLUMN IF NOT EXISTS restrictions varchar,
  ADD COLUMN IF NOT EXISTS minimum_order varchar,
  ADD COLUMN IF NOT EXISTS turnaround varchar;
ALTER TABLE public._cgp_providers_v
  ADD COLUMN IF NOT EXISTS version_suitable_for varchar,
  ADD COLUMN IF NOT EXISTS version_restrictions varchar,
  ADD COLUMN IF NOT EXISTS version_minimum_order varchar,
  ADD COLUMN IF NOT EXISTS version_turnaround varchar;
COMMIT;
