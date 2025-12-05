-- Create analytics_events table to track all user interactions
CREATE TABLE public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('card_click', 'whatsapp_click', 'website_click')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for faster queries by company and date
CREATE INDEX idx_analytics_events_company_id ON public.analytics_events(company_id);
CREATE INDEX idx_analytics_events_created_at ON public.analytics_events(created_at);
CREATE INDEX idx_analytics_events_event_type ON public.analytics_events(event_type);

-- Enable Row Level Security
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert events (public tracking)
CREATE POLICY "Anyone can insert analytics events"
ON public.analytics_events
FOR INSERT
WITH CHECK (true);

-- Allow anyone to read analytics (public dashboard)
CREATE POLICY "Anyone can read analytics events"
ON public.analytics_events
FOR SELECT
USING (true);