import { supabase } from "@/integrations/supabase/client";

export type EventType = 'card_click' | 'whatsapp_click' | 'website_click' | 'page_view';

export const trackEvent = async (companyId: string, eventType: EventType) => {
  try {
    const { error } = await supabase
      .from('analytics_events')
      .insert({ company_id: companyId, event_type: eventType });
    
    if (error) {
      console.error('Error tracking event:', error);
    }
  } catch (err) {
    console.error('Error tracking event:', err);
  }
};

export const trackPageView = async () => {
  try {
    const { error } = await supabase
      .from('analytics_events')
      .insert({ company_id: 'site', event_type: 'page_view' });
    
    if (error) {
      console.error('Error tracking page view:', error);
    }
  } catch (err) {
    console.error('Error tracking page view:', err);
  }
};

export interface AnalyticsData {
  companyId: string;
  cardClicks: number;
  whatsappClicks: number;
  websiteClicks: number;
  pageViews: number;
  dailyData: { date: string; card_click: number; whatsapp_click: number; website_click: number; page_view: number }[];
}

export const fetchAnalytics = async (
  companyId: string | null,
  days: number
): Promise<AnalyticsData | null> => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  let query = supabase
    .from('analytics_events')
    .select('*')
    .gte('created_at', startDate.toISOString());

  if (companyId && companyId !== 'all') {
    query = query.eq('company_id', companyId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching analytics:', error);
    return null;
  }

  // Calculate totals
  const cardClicks = data?.filter(e => e.event_type === 'card_click').length || 0;
  const whatsappClicks = data?.filter(e => e.event_type === 'whatsapp_click').length || 0;
  const websiteClicks = data?.filter(e => e.event_type === 'website_click').length || 0;
  const pageViews = data?.filter(e => e.event_type === 'page_view').length || 0;

  // Group by date for chart
  const dailyMap = new Map<string, { card_click: number; whatsapp_click: number; website_click: number; page_view: number }>();
  
  // Initialize all days in the range
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    dailyMap.set(dateStr, { card_click: 0, whatsapp_click: 0, website_click: 0, page_view: 0 });
  }

  // Fill with actual data
  data?.forEach(event => {
    const dateStr = new Date(event.created_at).toISOString().split('T')[0];
    const existing = dailyMap.get(dateStr);
    if (existing && event.event_type in existing) {
      (existing as Record<string, number>)[event.event_type]++;
    }
  });

  const dailyData = Array.from(dailyMap.entries())
    .map(([date, counts]) => ({ date, ...counts }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    companyId: companyId || 'all',
    cardClicks,
    whatsappClicks,
    websiteClicks,
    pageViews,
    dailyData,
  };
};

// Helper to generate company ID from title
export const generateCompanyId = (title: string): string => {
  return title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
};
