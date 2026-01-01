-- Add display_order column to companies table
ALTER TABLE public.companies 
ADD COLUMN display_order integer DEFAULT 0;

-- Update existing companies with sequential order based on created_at
WITH ordered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) as rn
  FROM public.companies
)
UPDATE public.companies c
SET display_order = o.rn
FROM ordered o
WHERE c.id = o.id;