-- Add cities array (keep city for backward compatibility, add cities array for multiple)
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS cities text[] DEFAULT '{}';

-- Add subcategories array (keep subcategory for backward compatibility, add subcategories array)
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS subcategories text[] DEFAULT '{}';

-- Add is_24h column for 24-hour business
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS is_24h boolean DEFAULT false;

-- Update existing rows to copy city to cities array if cities is empty
UPDATE public.companies 
SET cities = ARRAY[city] 
WHERE city IS NOT NULL AND city != '' AND (cities IS NULL OR cities = '{}');

-- Update existing rows to copy subcategory to subcategories array if subcategories is empty  
UPDATE public.companies 
SET subcategories = ARRAY[subcategory] 
WHERE subcategory IS NOT NULL AND subcategory != '' AND (subcategories IS NULL OR subcategories = '{}');