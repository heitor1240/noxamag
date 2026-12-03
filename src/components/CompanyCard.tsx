import { memo, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { trackEvent } from '@/hooks/useAnalytics';
import { generateCompanyUrl, slugify } from '@/lib/slugify';
import { FaWhatsapp } from 'react-icons/fa';
import { CitiesModal } from './CitiesModal';

import { BusinessHours } from '@/hooks/useCompanies';
import { isOpenNow } from '@/lib/businessHoursUtils';

interface CompanyCardProps {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  city: string;
  cities?: string[];
  segment: string;
  rating: number;
  slug?: string;
  businessHours?: BusinessHours;
  is24h?: boolean;
  planType?: string;
}

const CompanyCard = memo(
  ({
    id,
    title,
    subtitle,
    imageUrl,
    city,
    cities = [],
    segment,
    rating,
    slug,
    businessHours,
    is24h = false,
    planType,
  }: CompanyCardProps) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);

    const companySlug = slug || slugify(title);
    const companyUrl = generateCompanyUrl(companySlug);

    const openStatus = useMemo(() => isOpenNow(businessHours, is24h), [businessHours, is24h]);

    const handleClick = useCallback(() => {
      trackEvent(id, 'card_click');
    }, [id]);

    const handleImageLoad = useCallback(() => {
      setImageLoaded(true);
    }, []);

    const handleImageError = useCallback(() => {
      setImageError(true);
      setImageLoaded(true);
    }, []);

    return (
      <Link
        to={companyUrl}
        onClick={handleClick}
        className="group relative h-[340px] rounded-2xl overflow-hidden cursor-pointer block card-premium"
        style={{ contentVisibility: 'auto', containIntrinsicSize: '0 340px' }}
      >
        {/* Placeholder while loading */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gradient-to-br from-muted to-background animate-pulse" />
        )}

        {/* Background Image with lazy loading */}
        {!imageError && (
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            decoding="async"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Fallback for broken images */}
        {imageError && (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-muted flex items-center justify-center">
            <span className="text-4xl font-bold text-primary/30">{title.charAt(0)}</span>
          </div>
        )}

        {/* Premium Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-70 group-hover:opacity-80 transition-opacity duration-300" />

        {/* Hover glow effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-t from-primary/10 to-transparent" />

        {/* Content */}
        <div className="relative h-full flex flex-col p-6">
          {/* Top Section - Badge, WhatsApp, Favorite, Arrow */}
          <div className="flex items-start justify-between mb-auto">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className="bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/30">
                {segment}
              </Badge>
              {planType === 'demo' && (
                <Badge className="bg-amber-500/20 text-amber-300 border border-amber-400/40 font-semibold backdrop-blur-sm">
                  Plano gratuito
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/30 group-hover:bg-emerald-500/30 transition-colors">
                <FaWhatsapp className="h-4 w-4 text-emerald-400" />
              </div>
              
              <div className="p-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-2 group-hover:translate-x-0">
                <ArrowUpRight className="h-4 w-4 text-white" />
              </div>
            </div>
          </div>

          {/* Bottom Section - Company Info */}
          <div className="space-y-3 transform transition-transform duration-300 group-hover:-translate-y-1">
            <h3 className="text-2xl font-bold text-white drop-shadow-lg">{title}</h3>
            <p className="text-sm text-white/80 line-clamp-2 leading-relaxed">{subtitle}</p>

            {/* Location, Status, and Rating */}
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <div className="flex items-center gap-2">
                <CitiesModal primaryCity={city} secondaryCities={cities} />
                {openStatus !== null && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      openStatus
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${openStatus ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    {openStatus ? 'Aberto' : 'Fechado'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-2.5 py-1 rounded-full">
                <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                <span className="text-sm font-semibold text-white">{rating.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.id === nextProps.id &&
      prevProps.title === nextProps.title &&
      prevProps.subtitle === nextProps.subtitle &&
      prevProps.imageUrl === nextProps.imageUrl &&
      prevProps.rating === nextProps.rating &&
      prevProps.city === nextProps.city &&
      prevProps.cities === nextProps.cities &&
      prevProps.segment === nextProps.segment &&
      prevProps.slug === nextProps.slug &&
      prevProps.businessHours === nextProps.businessHours &&
      prevProps.is24h === nextProps.is24h &&
      prevProps.planType === nextProps.planType
    );
  },
);

CompanyCard.displayName = 'CompanyCard';

export default CompanyCard;
