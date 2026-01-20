import GoogleAd from '../GoogleAd';

interface SidebarAdProps {
  adSlot: string;
  className?: string;
}

const SidebarAd = ({ adSlot, className = '' }: SidebarAdProps) => {
  return (
    <div className={`hidden lg:block sticky top-4 ${className}`}>
      <GoogleAd 
        adSlot={adSlot}
        adFormat="vertical"
        className="min-h-[600px] w-[300px]"
      />
    </div>
  );
};

export default SidebarAd;
