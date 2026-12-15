ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS gallery_items jsonb NOT NULL DEFAULT '[]'::jsonb;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'company-gallery',
  'company-gallery',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE OR REPLACE FUNCTION public.protect_company_gallery_plan()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor_is_admin boolean := CASE
    WHEN auth.uid() IS NULL THEN false
    ELSE public.has_role(auth.uid(), 'admin'::app_role)
  END;
BEGIN
  IF jsonb_typeof(NEW.gallery_items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'A galeria deve ser uma lista de itens.'
      USING ERRCODE = '22023';
  END IF;

  IF jsonb_array_length(NEW.gallery_items) > 8 THEN
    RAISE EXCEPTION 'A galeria permite até 8 itens.'
      USING ERRCODE = '22023';
  END IF;

  IF actor_is_admin THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT'
    AND NEW.gallery_items IS DISTINCT FROM '[]'::jsonb
    AND NEW.plan_type NOT IN ('premium', 'pro', 'enterprise')
  THEN
    RAISE EXCEPTION 'A galeria está disponível apenas nos planos Premium.'
      USING ERRCODE = '42501';
  END IF;

  IF TG_OP = 'UPDATE'
    AND NEW.gallery_items IS DISTINCT FROM OLD.gallery_items
    AND OLD.plan_type NOT IN ('premium', 'pro', 'enterprise')
  THEN
    RAISE EXCEPTION 'A galeria está disponível apenas nos planos Premium.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_company_gallery_plan ON public.companies;
CREATE TRIGGER protect_company_gallery_plan
  BEFORE INSERT OR UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.protect_company_gallery_plan();

DROP POLICY IF EXISTS "Anyone can view company gallery images" ON storage.objects;
CREATE POLICY "Anyone can view company gallery images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'company-gallery');

DROP POLICY IF EXISTS "Company managers can upload gallery images" ON storage.objects;
CREATE POLICY "Company managers can upload gallery images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'company-gallery'
    AND (storage.foldername(name))[1] = 'gallery'
    AND EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id::text = (storage.foldername(name))[2]
        AND (
          public.has_role(auth.uid(), 'admin'::app_role)
          OR (
            companies.plan_type IN ('premium', 'pro', 'enterprise')
            AND (
              companies.owner_id = auth.uid()
              OR EXISTS (
                SELECT 1
                FROM public.company_access
                WHERE company_access.company_id = companies.id
                  AND lower(company_access.email) = lower(auth.jwt() ->> 'email')
              )
            )
          )
        )
    )
  );

DROP POLICY IF EXISTS "Company managers can delete gallery images" ON storage.objects;
CREATE POLICY "Company managers can delete gallery images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'company-gallery'
    AND (storage.foldername(name))[1] = 'gallery'
    AND EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id::text = (storage.foldername(name))[2]
        AND (
          public.has_role(auth.uid(), 'admin'::app_role)
          OR (
            companies.plan_type IN ('premium', 'pro', 'enterprise')
            AND (
              companies.owner_id = auth.uid()
              OR EXISTS (
                SELECT 1
                FROM public.company_access
                WHERE company_access.company_id = companies.id
                  AND lower(company_access.email) = lower(auth.jwt() ->> 'email')
              )
            )
          )
        )
    )
  );
