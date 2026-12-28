import { useEffect, useRef } from 'react';
import { hasMarketingConsent, validAdsenseClient } from '@/config/adsense';

interface GoogleAdProps {
  adSlot: string;
  adFormat?: 'auto' | 'rectangle' | 'horizontal' | 'vertical' | 'fluid';
  fullWidthResponsive?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

let scriptPromise: Promise<void> | null = null;

function loadAdsenseScript(client: string): Promise<void> {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Falha ao carregar o AdSense'));
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

/**
 * Anúncio somente com publisher/slot reais configurados e consentimento
 * de marketing. Sem isso, não renderiza nada — nada de placeholder
 * "Espaço para anúncio" nem script com ID falso em produção.
 */
const GoogleAd = ({
  adSlot,
  adFormat = 'auto',
  fullWidthResponsive = true,
  className = '',
  style = {},
}: GoogleAdProps) => {
  const adRef = useRef<HTMLModElement>(null);
  const isAdPushed = useRef(false);
  const adClient = validAdsenseClient(import.meta.env.VITE_GOOGLE_ADSENSE_CLIENT);
  const enabled = Boolean(adClient && adSlot && !import.meta.env.DEV && hasMarketingConsent());

  useEffect(() => {
    if (!enabled || isAdPushed.current || !adRef.current) return;
    loadAdsenseScript(adClient)
      .then(() => {
        if (!isAdPushed.current && adRef.current) {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
          isAdPushed.current = true;
        }
      })
      .catch(() => {
        // Anúncio é acessório: falha de rede não quebra a página.
      });
  }, [enabled, adClient]);

  if (!enabled) return null;

  return (
    <ins
      ref={adRef}
      className={`adsbygoogle block ${className}`}
      style={{ display: 'block', ...style }}
      data-ad-client={adClient}
      data-ad-slot={adSlot}
      data-ad-format={adFormat}
      data-full-width-responsive={fullWidthResponsive.toString()}
    />
  );
};

export default GoogleAd;
