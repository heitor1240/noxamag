import GoogleAd from '../GoogleAd';

interface BannerAdProps {
  adSlot: string;
  position?: 'top' | 'middle' | 'bottom';
  className?: string;
}

const BannerAd = ({ adSlot, position = 'middle', className = '' }: BannerAdProps) => {
  const positionStyles = {
    top: 'mt-0 mb-6',
    middle: 'my-6',
    bottom: 'mt-6 mb-0'
  };

  return (
    <div className={`w-full ${positionStyles[position]} ${className}`}>
      <GoogleAd 
        adSlot={adSlot}
        adFormat="horizontal"
        className="min-h-[90px] md:min-h-[100px]"
      />
    </div>
  );
};

export default BannerAd;
