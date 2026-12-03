import { useEffect, useRef } from 'react';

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

let adsenseScriptPromise: Promise<void> | null = null;

function loadAdsenseScript(adClient: string): Promise<void> {
  if (adsenseScriptPromise) return adsenseScriptPromise;

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adClient)}`;

  const scriptPromise = new Promise<void>((resolve, reject) => {
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google AdSense script failed to load.'));
    document.head.appendChild(script);
  });

  adsenseScriptPromise = scriptPromise.catch((error: unknown) => {
    adsenseScriptPromise = null;
    throw error;
  });

  return adsenseScriptPromise;
}

const GoogleAd = ({
  adSlot,
  adFormat = 'auto',
  fullWidthResponsive = true,
  className = '',
  style = {},
}: GoogleAdProps) => {
  const adRef = useRef<HTMLModElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isAdPushed = useRef(false);

  const adClient = import.meta.env.VITE_GOOGLE_ADSENSE_CLIENT || '';

  useEffect(() => {
    if (!adClient || !containerRef.current || isAdPushed.current) return;

    let cancelled = false;
    const initializeAd = () => {
      void loadAdsenseScript(adClient)
        .then(() => {
          if (cancelled || isAdPushed.current || !adRef.current) return;
          window.adsbygoogle = window.adsbygoogle || [];
          window.adsbygoogle.push({});
          isAdPushed.current = true;
        })
        .catch((error: unknown) => {
          console.error('Google AdSense error:', error);
        });
    };

    if (!('IntersectionObserver' in window)) {
      initializeAd();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          initializeAd();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(containerRef.current);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [adClient]);

  // Don't render in development or if no ad slot
  if (!adSlot || !adClient || import.meta.env.DEV) {
    return (
      <div
        className={`bg-muted/30 border border-dashed border-muted-foreground/20 rounded-lg flex items-center justify-center min-h-[100px] ${className}`}
      >
        <span className="text-muted-foreground text-sm">Espaço para anúncio</span>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="min-h-[100px]">
      <ins
        ref={adRef}
        className={`adsbygoogle block ${className}`}
        style={{ display: 'block', ...style }}
        data-ad-client={adClient}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={fullWidthResponsive.toString()}
      />
    </div>
  );
};

export default GoogleAd;
