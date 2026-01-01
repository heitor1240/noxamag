-- Add google_review_url column to companies table
ALTER TABLE public.companies 
ADD COLUMN google_review_url text DEFAULT NULL;