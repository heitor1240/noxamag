-- Cobrança recorrente via Asaas (Pix e cartão de crédito).
--
-- Ordem de publicação: aplicar esta migration ANTES do deploy do código
-- de cobrança e antes de configurar as variáveis ASAAS_* na Vercel.
-- Nenhum dado de cartão é armazenado: o pagador informa os dados na
-- página hospedada do Asaas e aqui ficam apenas identificadores,
-- status e datas da assinatura.
--
-- Escrita: somente a API serverless com a chave service_role (webhook
-- e checkout). O dono da empresa, o cliente com acesso atribuído
-- (company_access) e admins apenas leem a própria assinatura.

CREATE TABLE IF NOT EXISTS public.company_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies (id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'asaas',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'past_due', 'canceled', 'refunded', 'inactive', 'expired')),
  billing_type text NOT NULL DEFAULT 'UNDEFINED'
    CHECK (billing_type IN ('PIX', 'CREDIT_CARD', 'UNDEFINED')),
  value numeric(10, 2) NOT NULL DEFAULT 100.00 CHECK (value > 0),
  external_reference text NOT NULL UNIQUE,
  asaas_customer_id text,
  asaas_subscription_id text UNIQUE,
  asaas_payment_link_id text UNIQUE,
  checkout_url text,
  checkout_expires_at timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  next_due_date date,
  grace_until timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  canceled_at timestamptz,
  last_payment_id text,
  last_payment_status text,
  last_payment_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS company_subscriptions_company_idx
  ON public.company_subscriptions (company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS company_subscriptions_customer_idx
  ON public.company_subscriptions (asaas_customer_id)
  WHERE asaas_customer_id IS NOT NULL;
-- Uma única assinatura "viva" por empresa: evita cobrança duplicada
-- quando o cliente clica duas vezes ou abre dois checkouts.
CREATE UNIQUE INDEX IF NOT EXISTS company_subscriptions_one_live_per_company
  ON public.company_subscriptions (company_id)
  WHERE status IN ('pending', 'active', 'past_due');

CREATE TABLE IF NOT EXISTS public.payment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL DEFAULT 'asaas',
  event_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  company_id uuid REFERENCES public.companies (id) ON DELETE SET NULL,
  company_subscription_id uuid REFERENCES public.company_subscriptions (id) ON DELETE SET NULL,
  asaas_subscription_id text,
  asaas_payment_id text,
  -- Resumo mínimo do evento (sem dados de cartão nem payload completo).
  summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  processed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS payment_events_company_idx
  ON public.payment_events (company_id, created_at DESC);

ALTER TABLE public.company_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Company managers can view own subscription" ON public.company_subscriptions;
CREATE POLICY "Company managers can view own subscription"
  ON public.company_subscriptions
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_subscriptions.company_id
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
  );

DROP POLICY IF EXISTS "Admins can view payment events" ON public.payment_events;
CREATE POLICY "Admins can view payment events"
  ON public.payment_events
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Sem políticas de INSERT/UPDATE/DELETE para authenticated: a escrita
-- acontece só pela API serverless com service_role.
REVOKE ALL ON public.company_subscriptions FROM anon, authenticated;
REVOKE ALL ON public.payment_events FROM anon, authenticated;
GRANT SELECT ON public.company_subscriptions TO authenticated;
GRANT SELECT ON public.payment_events TO authenticated;
GRANT ALL ON public.company_subscriptions TO service_role;
GRANT ALL ON public.payment_events TO service_role;

COMMENT ON TABLE public.company_subscriptions IS
  'Assinatura recorrente da empresa (Asaas). Escrita somente pela API serverless; nenhum dado de cartão é armazenado.';
COMMENT ON TABLE public.payment_events IS
  'Eventos de webhook de pagamento já processados (idempotência por event_id).';

-- O webhook precisa alternar plan_type (demo <-> premium) sem usuário
-- logado. O trigger de proteção passa a reconhecer a service_role
-- (API serverless) como ator confiável, mantendo o bloqueio para
-- qualquer outro ator sem papel de admin.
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
  actor_is_service_role boolean :=
    COALESCE(auth.role(), '') = 'service_role'
    OR current_user IN ('service_role', 'postgres');
  owner_is_admin boolean := CASE
    WHEN auth.uid() IS NULL THEN false
    ELSE public.has_role(auth.uid(), 'admin'::app_role)
  END;
BEGIN
  IF actor_is_service_role THEN
    RETURN NEW;
  END IF;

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
