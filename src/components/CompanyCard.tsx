import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { trackEvent } from '@/hooks/useAnalytics';
import { generateCompanyUrl, slugify } from '@/lib/slugify';
import { FaWhatsapp } from 'react-icons/fa';
import { CitiesModal } from './CitiesModal';
import FavoriteButton from './FavoriteButton';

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
  }: CompanyCardProps) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);

    // Use slug prop if provided, otherwise generate from title
    const companySlug = slug || slugify(title);
    const companyUrl = generateCompanyUrl(companySlug);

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
            style={{ willChange: 'transform' }}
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

        {/* Favorite Button */}
        <div className="absolute top-4 right-4 z-10">
          <FavoriteButton companyId={id} />
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col p-6">
          {/* Top Section - Badge and WhatsApp Icon */}
          <div className="flex items-start justify-between mb-auto">
            <Badge className="bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/30">
              {segment}
            </Badge>
            <div className="flex items-center gap-2 mr-12">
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

            {/* Location and Rating */}
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <CitiesModal primaryCity={city} secondaryCities={cities} />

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
    // Custom comparison for better memoization
    return (
      prevProps.id === nextProps.id &&
      prevProps.title === nextProps.title &&
      prevProps.imageUrl === nextProps.imageUrl &&
      prevProps.rating === nextProps.rating &&
      prevProps.city === nextProps.city &&
      prevProps.segment === nextProps.segment &&
      prevProps.slug === nextProps.slug
    );
  },
);

CompanyCard.displayName = 'CompanyCard';

export default CompanyCard;
