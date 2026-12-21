-- Preserve existing branding on databases where these columns already exist.
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS logo_url text;
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS favicon_url text;
