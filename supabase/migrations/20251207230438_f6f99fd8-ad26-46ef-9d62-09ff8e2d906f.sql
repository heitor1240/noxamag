-- Drop the existing check constraint and recreate with page_view included
ALTER TABLE public.analytics_events DROP CONSTRAINT IF EXISTS analytics_events_event_type_check;

ALTER TABLE public.analytics_events ADD CONSTRAINT analytics_events_event_type_check 
CHECK (event_type IN ('card_click', 'whatsapp_click', 'website_click', 'page_view'));