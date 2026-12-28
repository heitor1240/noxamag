-- Perguntas frequentes da empresa, editáveis no painel do cliente.
--
-- O conteúdo nasce no dashboard (o cliente cadastra, edita, ordena e
-- oculta as próprias perguntas) e é apenas lido pela página pública e
-- pelo HTML entregue pelo servidor. As políticas espelham as de
-- company_products: leitura pública somente de FAQ ativa de empresa
-- ativa, aprovada e fora do plano demo; gestão pelo dono da empresa,
-- pelo cliente com acesso atribuído (company_access) e por admins.
-- Diferente dos produtos, o FAQ não é restrito aos planos pagos: ele é
-- parte do perfil que buscadores e assistentes de IA leem, então a
-- empresa pode preparar as perguntas antes mesmo da publicação.

CREATE TABLE IF NOT EXISTS public.company_faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  question text NOT NULL CHECK (char_length(btrim(question)) BETWEEN 1 AND 200),
  answer text NOT NULL CHECK (char_length(btrim(answer)) BETWEEN 1 AND 2000),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS company_faqs_company_order_idx
  ON public.company_faqs (company_id, display_order, created_at);

ALTER TABLE public.company_faqs ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.company_faqs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.company_faqs TO authenticated;

DROP POLICY IF EXISTS "Anyone can view published company faqs" ON public.company_faqs;
CREATE POLICY "Anyone can view published company faqs"
  ON public.company_faqs
  FOR SELECT
  TO anon, authenticated
  USING (
    is_active
    AND EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_faqs.company_id
        AND companies.is_active
        AND companies.review_status = 'approved'
        AND companies.plan_type <> 'demo'
    )
  );

DROP POLICY IF EXISTS "Owners can manage their company faqs" ON public.company_faqs;
CREATE POLICY "Owners can manage their company faqs"
  ON public.company_faqs
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_faqs.company_id
        AND companies.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.companies
      WHERE companies.id = company_faqs.company_id
        AND companies.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Assigned clients can manage company faqs" ON public.company_faqs;
CREATE POLICY "Assigned clients can manage company faqs"
  ON public.company_faqs
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.companies
      JOIN public.company_access
        ON company_access.company_id = companies.id
      WHERE companies.id = company_faqs.company_id
        AND lower(company_access.email) = lower(auth.jwt() ->> 'email')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.companies
      JOIN public.company_access
        ON company_access.company_id = companies.id
      WHERE companies.id = company_faqs.company_id
        AND lower(company_access.email) = lower(auth.jwt() ->> 'email')
    )
  );

DROP POLICY IF EXISTS "Admins can manage company faqs" ON public.company_faqs;
CREATE POLICY "Admins can manage company faqs"
  ON public.company_faqs
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
