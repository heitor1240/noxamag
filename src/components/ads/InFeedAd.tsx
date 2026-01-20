import GoogleAd from '../GoogleAd';

interface InFeedAdProps {
  adSlot: string;
  className?: string;
}

const InFeedAd = ({ adSlot, className = '' }: InFeedAdProps) => {
  return (
    <div className={`col-span-1 sm:col-span-2 lg:col-span-3 ${className}`}>
      <GoogleAd 
        adSlot={adSlot}
        adFormat="fluid"
        className="min-h-[250px]"
        style={{ minHeight: '250px' }}
      />
    </div>
  );
};

export default InFeedAd;
