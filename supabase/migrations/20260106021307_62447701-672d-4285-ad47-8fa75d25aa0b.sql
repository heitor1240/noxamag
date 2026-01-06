-- Drop the old constraint
ALTER TABLE public.analytics_events DROP CONSTRAINT analytics_events_event_type_check;

-- Add new constraint with all event types including the new ones
ALTER TABLE public.analytics_events ADD CONSTRAINT analytics_events_event_type_check 
CHECK (event_type = ANY (ARRAY['card_click', 'whatsapp_click', 'website_click', 'page_view', 'google_review_click', 'directions_click', 'share_click']::text[]));