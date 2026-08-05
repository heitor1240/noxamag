ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS owner_id uuid,
  ADD COLUMN IF NOT EXISTS plan_type text NOT NULL DEFAULT 'demo';

UPDATE public.companies SET plan_type = 'pro' WHERE owner_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS companies_owner_id_unique ON public.companies (owner_id) WHERE owner_id IS NOT NULL;

ALTER TABLE public.companies
  ALTER COLUMN subtitle DROP NOT NULL,
  ALTER COLUMN description DROP NOT NULL,
  ALTER COLUMN image_url DROP NOT NULL,
  ALTER COLUMN city DROP NOT NULL,
  ALTER COLUMN subtitle SET DEFAULT '',
  ALTER COLUMN description SET DEFAULT '',
  ALTER COLUMN image_url SET DEFAULT '',
  ALTER COLUMN city SET DEFAULT '';

CREATE POLICY "Owners can view their own company"
  ON public.companies FOR SELECT TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY "Owners can insert their own company"
  ON public.companies FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid() AND plan_type = 'demo');

CREATE POLICY "Owners can update their own company"
  ON public.companies FOR UPDATE TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owners can delete their own company"
  ON public.companies FOR DELETE TO authenticated
  USING (owner_id = auth.uid());

CREATE OR REPLACE FUNCTION public.protect_company_plan_type()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.plan_type IS DISTINCT FROM OLD.plan_type
     AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    NEW.plan_type := OLD.plan_type;
  END IF;
  IF NEW.owner_id IS DISTINCT FROM OLD.owner_id
     AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    NEW.owner_id := OLD.owner_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_company_plan_type ON public.companies;
CREATE TRIGGER protect_company_plan_type
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.protect_company_plan_type();

GRANT SELECT, INSERT, UPDATE, DELETE ON public.companies TO authenticated;
GRANT SELECT ON public.companies TO anon;
GRANT ALL ON public.companies TO service_role;