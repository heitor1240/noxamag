-- Add latitude and longitude columns to companies table for geolocation
ALTER TABLE public.companies 
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8);

-- Create index for geolocation queries
CREATE INDEX IF NOT EXISTS idx_companies_geolocation ON public.companies (latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;