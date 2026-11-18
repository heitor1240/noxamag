CREATE TABLE IF NOT EXISTS public.company_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 3000),
  price numeric(12, 2) CHECK (price IS NULL OR price >= 0),
  image_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS company_products_company_created_at_idx
  ON public.company_products (company_id, created_at DESC);

ALTER TABLE public.company_products ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.company_products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.company_products TO authenticated;

DROP POLICY IF EXISTS "Anyone can view published company products" ON public.company_products;
CREATE POLICY "Anyone can view published company products"
  ON public.company_products
  FOR SELECT
  TO anon, authenticated
  USING (
    is_active
    AND EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_products.company_id
        AND companies.plan_type IN ('premium', 'pro', 'enterprise')
        AND companies.is_active
        AND companies.review_status = 'approved'
    )
  );

DROP POLICY IF EXISTS "Owners can view their company products" ON public.company_products;
CREATE POLICY "Owners can view their company products"
  ON public.company_products
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_products.company_id
        AND companies.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Premium owners can insert company products" ON public.company_products;
CREATE POLICY "Premium owners can insert company products"
  ON public.company_products
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_products.company_id
        AND companies.owner_id = auth.uid()
        AND companies.plan_type IN ('premium', 'pro', 'enterprise')
    )
  );

DROP POLICY IF EXISTS "Premium owners can update company products" ON public.company_products;
CREATE POLICY "Premium owners can update company products"
  ON public.company_products
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_products.company_id
        AND companies.owner_id = auth.uid()
        AND companies.plan_type IN ('premium', 'pro', 'enterprise')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_products.company_id
        AND companies.owner_id = auth.uid()
        AND companies.plan_type IN ('premium', 'pro', 'enterprise')
    )
  );

DROP POLICY IF EXISTS "Premium owners can delete company products" ON public.company_products;
CREATE POLICY "Premium owners can delete company products"
  ON public.company_products
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_products.company_id
        AND companies.owner_id = auth.uid()
        AND companies.plan_type IN ('premium', 'pro', 'enterprise')
    )
  );

DROP POLICY IF EXISTS "Premium owners can upload product images" ON storage.objects;
CREATE POLICY "Premium owners can upload product images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'company-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.owner_id = auth.uid()
        AND companies.plan_type IN ('premium', 'pro', 'enterprise')
    )
  );
