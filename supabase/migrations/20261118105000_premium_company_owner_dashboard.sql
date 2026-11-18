CREATE OR REPLACE FUNCTION public.protect_company_plan_type()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  submitted_social_media jsonb := NEW.social_media;
  owner_is_admin boolean := public.has_role(auth.uid(), 'admin'::app_role);
  owner_has_premium boolean :=
    OLD.plan_type IN ('premium', 'pro', 'enterprise');
BEGIN
  IF owner_is_admin THEN
    RETURN NEW;
  END IF;

  NEW.plan_type := OLD.plan_type;
  NEW.owner_id := OLD.owner_id;
  NEW.contact_email := OLD.contact_email;
  NEW.slug := OLD.slug;
  NEW.is_active := OLD.is_active;
  NEW.review_status := OLD.review_status;
  NEW.rejection_reason := OLD.rejection_reason;
  NEW.rating := OLD.rating;
  NEW.display_order := OLD.display_order;
  NEW.is_24h := OLD.is_24h;

  IF NOT owner_has_premium THEN
    NEW.subtitle := OLD.subtitle;
    NEW.cities := OLD.cities;
    NEW.subcategory := OLD.subcategory;
    NEW.subcategories := OLD.subcategories;
    NEW.business_hours := OLD.business_hours;
    NEW.keywords := OLD.keywords;
    NEW.latitude := OLD.latitude;
    NEW.longitude := OLD.longitude;
    NEW.social_media := COALESCE(OLD.social_media, '{}'::jsonb) - 'instagram';

    IF submitted_social_media IS NOT NULL AND submitted_social_media ? 'instagram' THEN
      NEW.social_media := NEW.social_media
        || jsonb_build_object('instagram', submitted_social_media->'instagram');
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP POLICY IF EXISTS "Owners can upload company profile images" ON storage.objects;
DROP POLICY IF EXISTS "Proprietários podem carregar imagens de perfil da empresa" ON storage.objects;

CREATE POLICY "Owners can upload company profile images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'company-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND EXISTS (
    SELECT 1
    FROM public.companies
    WHERE owner_id = auth.uid()
  )
);
