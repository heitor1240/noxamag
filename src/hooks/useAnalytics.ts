import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

export type EventType =
  | 'card_click'
  | 'whatsapp_click'
  | 'website_click'
  | 'page_view'
  | 'google_review_click'
  | 'directions_click'
  | 'share_click';
export type DeviceType = 'mobile' | 'desktop';

// Detect if user is on mobile device
const getDeviceType = (): DeviceType => {
  const userAgent = navigator.userAgent || navigator.vendor;
  const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
    userAgent.toLowerCase(),
  );
  return isMobile ? 'mobile' : 'desktop';
};

/** Respeita o banner: quem escolheu "somente essenciais" não gera analytics. */
const analyticsAllowed = (): boolean => {
  try {
    const raw = localStorage.getItem('cookieConsent');
    if (!raw) return true;
    return JSON.parse(raw)?.analytics !== false;
  } catch {
    return true;
  }
};

export const trackEvent = async (companyId: string, eventType: EventType) => {
  if (!analyticsAllowed()) return;
  try {
    const deviceType = getDeviceType();
    const { error } = await supabase
      .from('analytics_events')
      .insert({ company_id: companyId, event_type: eventType, device_type: deviceType });

    if (error) {
      console.error('Error tracking event:', error);
    }
  } catch (err) {
    console.error('Error tracking event:', err);
  }
};

export const trackPageView = async () => {
  if (!analyticsAllowed()) return;
  try {
    const deviceType = getDeviceType();
    const { error } = await supabase
      .from('analytics_events')
      .insert({ company_id: 'site', event_type: 'page_view', device_type: deviceType });

    if (error) {
      console.error('Error tracking page view:', error);
    }
  } catch (err) {
    console.error('Error tracking page view:', err);
  }
};

export interface DeviceData {
  mobile: number;
  desktop: number;
}

export interface AnalyticsData {
  companyId: string;
  cardClicks: number;
  whatsappClicks: number;
  websiteClicks: number;
  pageViews: number;
  googleReviewClicks: number;
  directionsClicks: number;
  shareClicks: number;
  deviceData: DeviceData;
  dailyData: {
    date: string;
    card_click: number;
    whatsapp_click: number;
    website_click: number;
    page_view: number;
    google_review_click: number;
    directions_click: number;
    share_click: number;
  }[];
}

export const fetchAnalytics = async (
  companyId: string | null,
  days: number,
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
  const cardClicks = data?.filter((e) => e.event_type === 'card_click').length || 0;
  const whatsappClicks = data?.filter((e) => e.event_type === 'whatsapp_click').length || 0;
  const websiteClicks = data?.filter((e) => e.event_type === 'website_click').length || 0;
  const pageViews = data?.filter((e) => e.event_type === 'page_view').length || 0;
  const googleReviewClicks =
    data?.filter((e) => e.event_type === 'google_review_click').length || 0;
  const directionsClicks = data?.filter((e) => e.event_type === 'directions_click').length || 0;
  const shareClicks = data?.filter((e) => e.event_type === 'share_click').length || 0;

  // Calculate device data for page views
  const pageViewEvents =
    (data as Tables<'analytics_events'>[] | undefined)?.filter(
      (e) => e.event_type === 'page_view',
    ) || [];
  const deviceData: DeviceData = {
    mobile: pageViewEvents.filter((e) => e.device_type === 'mobile').length,
    desktop: pageViewEvents.filter((e) => e.device_type === 'desktop' || !e.device_type).length,
  };

  // Group by date for chart
  const dailyMap = new Map<
    string,
    {
      card_click: number;
      whatsapp_click: number;
      website_click: number;
      page_view: number;
      google_review_click: number;
      directions_click: number;
      share_click: number;
    }
  >();

  // Initialize all days in the range
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    dailyMap.set(dateStr, {
      card_click: 0,
      whatsapp_click: 0,
      website_click: 0,
      page_view: 0,
      google_review_click: 0,
      directions_click: 0,
      share_click: 0,
    });
  }

  // Fill with actual data
  (data as Tables<'analytics_events'>[] | undefined)?.forEach((event) => {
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
    googleReviewClicks,
    directionsClicks,
    shareClicks,
    deviceData,
    dailyData,
  };
};

// Helper to generate company ID from title
export const generateCompanyId = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
};

// Generate monthly report data
export const fetchMonthlyReport = async (companyId: string, companyName: string) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  let query = supabase
    .from('analytics_events')
    .select('*')
    .gte('created_at', startOfMonth.toISOString())
    .lte('created_at', endOfMonth.toISOString());

  if (companyId !== 'all') {
    query = query.eq('company_id', companyId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching monthly report:', error);
    return null;
  }

  // Calculate totals
  const cardClicks = data?.filter((e) => e.event_type === 'card_click').length || 0;
  const whatsappClicks = data?.filter((e) => e.event_type === 'whatsapp_click').length || 0;
  const websiteClicks = data?.filter((e) => e.event_type === 'website_click').length || 0;
  const pageViews = data?.filter((e) => e.event_type === 'page_view').length || 0;
  const googleReviewClicks =
    data?.filter((e) => e.event_type === 'google_review_click').length || 0;
  const directionsClicks = data?.filter((e) => e.event_type === 'directions_click').length || 0;
  const shareClicks = data?.filter((e) => e.event_type === 'share_click').length || 0;

  // Device breakdown
  const pageViewEvents =
    (data as Tables<'analytics_events'>[] | undefined)?.filter(
      (e) => e.event_type === 'page_view',
    ) || [];
  const mobileViews = pageViewEvents.filter((e) => e.device_type === 'mobile').length;
  const desktopViews = pageViewEvents.filter(
    (e) => e.device_type === 'desktop' || !e.device_type,
  ).length;

  // Group by day
  const dailyMap = new Map<
    string,
    {
      card_click: number;
      whatsapp_click: number;
      website_click: number;
      page_view: number;
      google_review_click: number;
      directions_click: number;
      share_click: number;
    }
  >();

  (data as Tables<'analytics_events'>[] | undefined)?.forEach((event) => {
    const dateStr = new Date(event.created_at).toISOString().split('T')[0];
    if (!dailyMap.has(dateStr)) {
      dailyMap.set(dateStr, {
        card_click: 0,
        whatsapp_click: 0,
        website_click: 0,
        page_view: 0,
        google_review_click: 0,
        directions_click: 0,
        share_click: 0,
      });
    }
    const existing = dailyMap.get(dateStr)!;
    if (event.event_type in existing) {
      (existing as Record<string, number>)[event.event_type]++;
    }
  });

  const dailyData = Array.from(dailyMap.entries())
    .map(([date, counts]) => ({ date, ...counts }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const monthName = startOfMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return {
    companyName: companyId === 'all' ? 'Todas as Empresas' : companyName,
    monthName,
    startDate: startOfMonth.toLocaleDateString('pt-BR'),
    endDate: endOfMonth.toLocaleDateString('pt-BR'),
    totals: {
      pageViews,
      cardClicks,
      whatsappClicks,
      websiteClicks,
      googleReviewClicks,
      directionsClicks,
      shareClicks,
    },
    devices: {
      mobile: mobileViews,
      desktop: desktopViews,
    },
    dailyData,
  };
};

// Generate CSV content from report data
export const generateReportCSV = (report: Awaited<ReturnType<typeof fetchMonthlyReport>>) => {
  if (!report) return '';

  const lines: string[] = [];

  // Header
  lines.push(`Relatório Mensal - ${report.companyName}`);
  lines.push(`Período: ${report.startDate} a ${report.endDate}`);
  lines.push('');

  // Totals
  lines.push('RESUMO GERAL');
  lines.push('Métrica,Valor');
  lines.push(`Visualizações de Página,${report.totals.pageViews}`);
  lines.push(`Cliques no Card,${report.totals.cardClicks}`);
  lines.push(`Cliques WhatsApp,${report.totals.whatsappClicks}`);
  lines.push(`Cliques no Site,${report.totals.websiteClicks}`);
  lines.push(`Avaliação Google,${report.totals.googleReviewClicks}`);
  lines.push(`Como Chegar,${report.totals.directionsClicks}`);
  lines.push(`Compartilhamentos,${report.totals.shareClicks}`);
  lines.push('');

  // Device breakdown
  lines.push('VISUALIZAÇÕES POR DISPOSITIVO');
  lines.push('Dispositivo,Quantidade');
  lines.push(`Mobile,${report.devices.mobile}`);
  lines.push(`Desktop,${report.devices.desktop}`);
  lines.push('');

  // Daily data
  lines.push('DADOS DIÁRIOS');
  lines.push(
    'Data,Visualizações,Cliques Card,WhatsApp,Site,Avaliação Google,Como Chegar,Compartilhamentos',
  );
  report.dailyData.forEach((day) => {
    const formattedDate = new Date(day.date).toLocaleDateString('pt-BR');
    lines.push(
      `${formattedDate},${day.page_view},${day.card_click},${day.whatsapp_click},${day.website_click},${day.google_review_click},${day.directions_click},${day.share_click}`,
    );
  });

  return lines.join('\n');
};
