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

const GoogleAd = ({
  adSlot,
  adFormat = 'auto',
  fullWidthResponsive = true,
  className = '',
  style = {},
}: GoogleAdProps) => {
  const adRef = useRef<HTMLModElement>(null);
  const isAdPushed = useRef(false);

  const adClient = import.meta.env.VITE_GOOGLE_ADSENSE_CLIENT || '';

  useEffect(() => {
    if (!isAdPushed.current && adRef.current && adClient && typeof window !== 'undefined') {
      try {
        if (window.adsbygoogle) {
          window.adsbygoogle.push({});
          isAdPushed.current = true;
        }
      } catch (error) {
        console.error('Google AdSense error:', error);
      }
    }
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
    <ins
      ref={adRef}
      className={`adsbygoogle block ${className}`}
      style={{ display: 'block', ...style }}
      data-ad-client={import.meta.env.VITE_GOOGLE_ADSENSE_CLIENT || ''}
      data-ad-slot={adSlot}
      data-ad-format={adFormat}
      data-full-width-responsive={fullWidthResponsive.toString()}
    />
  );
};

export default GoogleAd;
