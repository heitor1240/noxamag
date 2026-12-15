CREATE TABLE public.company_access (
  company_id uuid PRIMARY KEY REFERENCES public.companies(id) ON DELETE CASCADE,
  email text NOT NULL CHECK (email = lower(trim(email))),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX company_access_email_unique ON public.company_access (lower(email));

ALTER TABLE public.company_access ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage company access"
  ON public.company_access
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Clients can view their company access"
  ON public.company_access
  FOR SELECT
  TO authenticated
  USING (lower(email) = lower(auth.jwt() ->> 'email'));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.company_access TO authenticated;

CREATE POLICY "Assigned clients can update their company"
  ON public.companies
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.company_access
      WHERE company_access.company_id = companies.id
        AND lower(company_access.email) = lower(auth.jwt() ->> 'email')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.company_access
      WHERE company_access.company_id = companies.id
        AND lower(company_access.email) = lower(auth.jwt() ->> 'email')
    )
  );

DROP POLICY IF EXISTS "Assigned clients can manage premium company products"
  ON public.company_products;

CREATE POLICY "Assigned clients can manage premium company products"
  ON public.company_products
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.companies
      JOIN public.company_access
        ON company_access.company_id = companies.id
      WHERE companies.id = company_products.company_id
        AND companies.plan_type IN ('premium', 'pro', 'enterprise')
        AND lower(company_access.email) = lower(auth.jwt() ->> 'email')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.companies
      JOIN public.company_access
        ON company_access.company_id = companies.id
      WHERE companies.id = company_products.company_id
        AND companies.plan_type IN ('premium', 'pro', 'enterprise')
        AND lower(company_access.email) = lower(auth.jwt() ->> 'email')
    )
  );

DROP POLICY IF EXISTS "Assigned clients can upload company images"
  ON storage.objects;

CREATE POLICY "Assigned clients can upload company images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'company-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND EXISTS (
      SELECT 1
      FROM public.company_access
      WHERE lower(company_access.email) = lower(auth.jwt() ->> 'email')
    )
  );
