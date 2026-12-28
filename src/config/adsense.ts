// Google AdSense — desligado por padrão.
//
// Nada de placeholder em produção: sem publisher e slots reais
// configurados via ambiente, nenhum script carrega e nenhuma caixa
// "Espaço para anúncio" aparece. Para ativar:
//   VITE_GOOGLE_ADSENSE_CLIENT=ca-pub-<id real>
//   VITE_ADSENSE_SLOT_HOME_TOP_BANNER=<slot real> (e os demais abaixo)
// O script só é injetado após consentimento de marketing no banner
// de cookies (ver GoogleAd).

const slot = (value: string | undefined) => (value && /^\d+$/.test(value) ? value : '');

export const AD_SLOTS = {
  HOME_TOP_BANNER: slot(import.meta.env.VITE_ADSENSE_SLOT_HOME_TOP_BANNER),
  HOME_IN_FEED: slot(import.meta.env.VITE_ADSENSE_SLOT_HOME_IN_FEED),
  HOME_BOTTOM_BANNER: slot(import.meta.env.VITE_ADSENSE_SLOT_HOME_BOTTOM_BANNER),
  COMPANY_SIDEBAR: slot(import.meta.env.VITE_ADSENSE_SLOT_COMPANY_SIDEBAR),
  COMPANY_BOTTOM: slot(import.meta.env.VITE_ADSENSE_SLOT_COMPANY_BOTTOM),
  FOOTER_BANNER: slot(import.meta.env.VITE_ADSENSE_SLOT_FOOTER_BANNER),
} as const;

/** Publisher válido: ca-pub- seguido só de dígitos (rejeita placeholder). */
export function validAdsenseClient(value: string | undefined): string {
  return value && /^ca-pub-\d+$/.test(value) ? value : '';
}

/** Consentimento de marketing gravado pelo CookieBanner. */
export function hasMarketingConsent(): boolean {
  try {
    const raw = localStorage.getItem('cookieConsent');
    if (!raw) return false;
    return JSON.parse(raw)?.marketing === true;
  } catch {
    return false;
  }
}
