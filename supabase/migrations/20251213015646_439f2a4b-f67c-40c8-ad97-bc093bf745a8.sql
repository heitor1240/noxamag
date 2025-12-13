-- Add device_type column to analytics_events table
ALTER TABLE public.analytics_events 
ADD COLUMN device_type TEXT DEFAULT 'desktop';

-- Create index for better query performance
CREATE INDEX idx_analytics_events_device_type ON public.analytics_events(device_type);