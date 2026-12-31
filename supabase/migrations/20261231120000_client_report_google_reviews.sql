-- Relatório mensal no painel do cliente + avaliação real do Google.
-- A nota/contagem só aparecem quando cadastradas a partir do perfil real
-- da empresa no Google (dashboard do dono premium ou admin); nada é inventado.
ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS google_rating numeric(2,1)
    CHECK (google_rating IS NULL OR (google_rating >= 0 AND google_rating <= 5)),
  ADD COLUMN IF NOT EXISTS google_review_count integer
    CHECK (google_review_count IS NULL OR google_review_count >= 0),
  ADD COLUMN IF NOT EXISTS google_rating_updated_at timestamptz;

DROP POLICY IF EXISTS "Company owners can read own analytics events" ON public.analytics_events;
CREATE POLICY "Company owners can read own analytics events"
ON public.analytics_events
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.companies
    WHERE companies.id::text = analytics_events.company_id
      AND companies.owner_id = auth.uid()
  )
);
