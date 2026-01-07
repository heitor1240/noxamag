import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { trackEvent } from "@/hooks/useAnalytics";
import { generateCompanyUrl } from "@/lib/slugify";
import { FaWhatsapp } from "react-icons/fa";

interface CompanyCardProps {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  city: string;
  segment: string;
  rating: number;
}

const CompanyCard = memo(({ id, title, subtitle, imageUrl, city, segment, rating }: CompanyCardProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  
  const handleClick = () => {
    trackEvent(id, 'card_click');
  };

  const companyUrl = generateCompanyUrl(title, segment, city);

  return (
    <Link 
      to={companyUrl}
      onClick={handleClick}
      className="group relative h-[320px] rounded-xl overflow-hidden cursor-pointer transition-transform duration-300 hover:scale-[1.02] block"
    >
      {/* Placeholder while loading */}
      {!imageLoaded && (
        <div className="absolute inset-0 bg-muted animate-pulse" />
      )}
      
      {/* Background Image with lazy loading */}
      <img
        src={imageUrl}
        alt={title}
        loading="lazy"
        decoding="async"
        onLoad={() => setImageLoaded(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors duration-300" />
      
      {/* Content */}
      <div className="relative h-full flex flex-col p-6">
        {/* Top Section - Badge and WhatsApp Icon */}
        <div className="flex items-start justify-between mb-auto">
          <Badge className="bg-primary/90 text-primary-foreground hover:bg-primary">
            {segment}
          </Badge>
          <FaWhatsapp className="h-5 w-5 text-white/80" />
        </div>
        
        {/* Bottom Section - Company Info */}
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-white">{title}</h3>
          <p className="text-sm text-white/90 line-clamp-2">{subtitle}</p>
          
          {/* Location and Rating */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1 text-white/80">
              <MapPin className="h-4 w-4" />
              <span className="text-sm">{city}</span>
            </div>
            
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium text-white">{rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
});

CompanyCard.displayName = 'CompanyCard';

export default CompanyCard;
