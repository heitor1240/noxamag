import { memo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Star, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { trackEvent } from "@/hooks/useAnalytics";
import { generateCompanyUrl } from "@/lib/slugify";
import { FaWhatsapp } from "react-icons/fa";
import { CitiesModal } from "./CitiesModal";

interface CompanyCardProps {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  city: string;
  cities?: string[];
  segment: string;
  rating: number;
  index?: number;
}

const CompanyCard = memo(({ id, title, subtitle, imageUrl, city, cities = [], segment, rating, index = 0 }: CompanyCardProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  
  const handleClick = useCallback(() => {
    trackEvent(id, 'card_click');
  }, [id]);

  const companyUrl = generateCompanyUrl(title, segment, city);

  // Staggered animation delay based on index
  const animationDelay = `${Math.min(index * 50, 300)}ms`;

  return (
    <Link 
      to={companyUrl}
      onClick={handleClick}
      className="group relative h-[340px] rounded-2xl overflow-hidden cursor-pointer block card-premium content-auto opacity-0 animate-fade-in"
      style={{ animationDelay, animationFillMode: 'forwards' }}
    >
      {/* Placeholder while loading */}
      {!imageLoaded && (
        <div className="absolute inset-0 bg-gradient-to-br from-muted to-background animate-pulse" />
      )}
      
      {/* Background Image with lazy loading */}
      <img
        src={imageUrl}
        alt={`${title} - ${segment}`}
        loading="lazy"
        decoding="async"
        onLoad={() => setImageLoaded(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-105 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
      
      {/* Premium Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 group-hover:from-black/95 transition-all duration-500" />
      
      {/* Subtle border glow on hover */}
      <div className="absolute inset-0 rounded-2xl ring-1 ring-white/10 group-hover:ring-primary/30 transition-all duration-300" />
      
      {/* Content */}
      <div className="relative h-full flex flex-col p-6">
        {/* Top Section - Badge and WhatsApp Icon */}
        <div className="flex items-start justify-between mb-auto">
          <Badge className="bg-primary/90 text-primary-foreground font-semibold shadow-lg shadow-primary/20 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
            {segment}
          </Badge>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-full bg-green-500/20 backdrop-blur-sm border border-green-500/30 group-hover:bg-green-500/30 group-hover:scale-110 transition-all duration-300">
              <FaWhatsapp className="h-4 w-4 text-green-400" />
            </div>
            <div className="p-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
              <ArrowUpRight className="h-4 w-4 text-white" />
            </div>
          </div>
        </div>
        
        {/* Bottom Section - Company Info */}
        <div className="space-y-3 transform transition-all duration-300 group-hover:-translate-y-1">
          <h3 className="text-2xl font-bold text-white drop-shadow-lg line-clamp-2 leading-tight">{title}</h3>
          <p className="text-sm text-white/75 line-clamp-2 leading-relaxed">{subtitle}</p>
          
          {/* Location and Rating */}
          <div className="flex items-center justify-between pt-3 border-t border-white/10 group-hover:border-white/20 transition-colors duration-300">
            <CitiesModal primaryCity={city} secondaryCities={cities} />
            
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full group-hover:bg-primary/20 transition-colors duration-300">
              <Star className="h-3.5 w-3.5 fill-primary text-primary" />
              <span className="text-sm font-semibold text-white">{rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
});

CompanyCard.displayName = 'CompanyCard';

export default CompanyCard;
