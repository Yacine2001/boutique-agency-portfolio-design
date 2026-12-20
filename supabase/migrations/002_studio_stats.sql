-- Add missing statistics columns without changing any existing values.
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat1_value text NOT NULL DEFAULT '+8';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat1_label_fr text NOT NULL DEFAULT 'Boutiques & projets';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat1_label_en text NOT NULL DEFAULT 'Stores & projects';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat1_label_ar text NOT NULL DEFAULT 'متاجر ومشاريع';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat2_value text NOT NULL DEFAULT '58';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat2_label_fr text NOT NULL DEFAULT 'Wilayas intégrées';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat2_label_en text NOT NULL DEFAULT 'Wilayas covered';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat2_label_ar text NOT NULL DEFAULT 'ولاية مدعومة';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat3_value text NOT NULL DEFAULT 'WhatsApp';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat3_label_fr text NOT NULL DEFAULT 'Support direct WhatsApp';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat3_label_en text NOT NULL DEFAULT 'Direct WhatsApp support';
ALTER TABLE public.studio_settings ADD COLUMN IF NOT EXISTS stat3_label_ar text NOT NULL DEFAULT 'دعم مباشر عبر واتساب';
