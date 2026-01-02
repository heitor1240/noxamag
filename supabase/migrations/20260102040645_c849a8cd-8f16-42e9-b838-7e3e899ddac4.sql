-- Add new columns to companies table
ALTER TABLE public.companies 
ADD COLUMN IF NOT EXISTS subcategory text,
ADD COLUMN IF NOT EXISTS business_hours jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS social_media jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS keywords text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS address text;

-- Update existing records to have default values
UPDATE public.companies SET 
  subcategory = COALESCE(subcategory, null),
  business_hours = COALESCE(business_hours, '{}'),
  social_media = COALESCE(social_media, '{}'),
  is_active = COALESCE(is_active, true),
  keywords = COALESCE(keywords, '{}'),
  address = COALESCE(address, null)
WHERE true;