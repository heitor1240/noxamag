import { Link } from "react-router-dom";
import { MapPin, Star, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { trackEvent, generateCompanyId } from "@/hooks/useAnalytics";
import { generateCompanyUrl } from "@/lib/slugify";
import { FaWhatsapp } from "react-icons/fa";

interface CompanyCardProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  city: string;
  segment: string;
  rating: number;
}

const CompanyCard = ({ title, subtitle, imageUrl, city, segment, rating }: CompanyCardProps) => {
  const handleClick = () => {
    const companyId = generateCompanyId(title);
    trackEvent(companyId, 'card_click');
  };

  const companyUrl = generateCompanyUrl(title, segment, city);

  return (
    <Link 
      to={companyUrl}
      onClick={handleClick}
      className="group relative h-[320px] rounded-xl overflow-hidden cursor-pointer transition-transform duration-300 hover:scale-[1.02] block"
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
        style={{ backgroundImage: `url(${imageUrl})` }}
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
          <p className="text-sm text-white/90">{subtitle}</p>
          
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
};

export default CompanyCard;
