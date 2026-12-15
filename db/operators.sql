-- Apply to cgp_community only. Existing users and sign-in settings stay unchanged.
ALTER TYPE public.enum_users_role ADD VALUE IF NOT EXISTS 'cgp-operator';
