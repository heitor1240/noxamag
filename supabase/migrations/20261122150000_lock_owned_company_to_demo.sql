ALTER TABLE public.companies
  ALTER COLUMN plan_type SET DEFAULT 'demo';

CREATE OR REPLACE FUNCTION public.protect_company_plan_type()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  submitted_social_media jsonb := CASE
    WHEN TG_OP = 'UPDATE' THEN NEW.social_media
    ELSE NULL
  END;
  owner_is_admin boolean := CASE
    WHEN auth.uid() IS NULL THEN false
    ELSE public.has_role(auth.uid(), 'admin'::app_role)
  END;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.owner_id IS NOT NULL AND NOT owner_is_admin THEN
      NEW.plan_type := 'demo';
      NEW.review_status := 'pending';
      NEW.is_active := false;
    END IF;

    RETURN NEW;
  END IF;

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

  IF NOT (OLD.plan_type IN ('premium', 'pro', 'enterprise')) THEN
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

DROP TRIGGER IF EXISTS protect_company_plan_type_insert ON public.companies;
CREATE TRIGGER protect_company_plan_type_insert
  BEFORE INSERT ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.protect_company_plan_type();
