import { BusinessHours } from '@/hooks/useCompanies';

// DB stores English day names
const DAY_MAP: Record<number, string> = {
  0: 'sunday',
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday',
};

export function isOpenNow(businessHours: BusinessHours | null | undefined, is24h: boolean): boolean | null {
  if (is24h) return true;
  if (!businessHours || Object.keys(businessHours).length === 0) return null;

  const now = new Date();
  const dayKey = DAY_MAP[now.getDay()];
  const dayHours = businessHours[dayKey];

  if (!dayHours) return false;
  if (dayHours.is24h) return true;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [openH, openM] = dayHours.open.split(':').map(Number);
  const [closeH, closeM] = dayHours.close.split(':').map(Number);

  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;

  if (closeMinutes <= openMinutes) {
    return currentMinutes >= openMinutes || currentMinutes < closeMinutes;
  }

  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}
