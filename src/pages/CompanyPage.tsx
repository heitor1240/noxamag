import { useParams, Link } from 'react-router-dom';
import { useEffect, useState, lazy, Suspense, useMemo, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Star, Globe, MapPin, Loader2, Navigation, Share2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCompany, usePublicCompanies, type PublicCompany } from '@/hooks/useCompanies';
import { slugify } from '@/lib/slugify';
import { trackEvent } from '@/hooks/useAnalytics';
import Footer from '@/components/Footer';
import CompanyCard from '@/components/CompanyCard';
import { FaWhatsapp, FaGoogle } from 'react-icons/fa';
import { BusinessHoursModal } from '@/components/BusinessHoursModal';
import { SocialMediaIcons } from '@/components/SocialMediaIcons';
import { CompanyProductsDisplay } from '@/components/CompanyProductsDisplay';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

// Lazy load map component for better performance
const CompanyMap = lazy(() => import('@/components/CompanyMap'));

const MAX_VISIBLE_SUBCATEGORIES = 3;
const SITE_URL = 'https://www.noxamag.com';

function DeferredCompanyMap({
  latitude,
  longitude,
  companyName,
  address,
  onDirectionsClick,
}: {
  latitude: number;
  longitude: number;
  companyName: string;
  address?: string;
  onDirectionsClick: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (!('IntersectionObserver' in window)) {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={containerRef} className="mb-8">
      <h2 className="text-xl font-semibold text-foreground mb-4">Localização</h2>
      {isNearViewport ? (
        <Suspense
          fallback={
            <div className="h-[300px] md:h-[400px] rounded-xl bg-muted animate-pulse flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          }
        >
          <CompanyMap
            latitude={latitude}
            longitude={longitude}
            companyName={companyName}
            address={address}
            onDirectionsClick={onDirectionsClick}
          />
        </Suspense>
      ) : (
        <div className="h-[300px] md:h-[400px] rounded-xl bg-muted" aria-hidden="true" />
      )}
    </section>
  );
}

// Similar companies component
function SimilarCompanies({
  currentCompany,
}: {
  currentCompany: PublicCompany;
}) {
  const { data: companies = [] } = usePublicCompanies();

  const similar = useMemo(() => {
    return companies
      .filter(
        (c) =>
          c.id !== currentCompany.id &&
          (c.segment === currentCompany.segment || c.city === currentCompany.city),
      )
      .slice(0, 3);
  }, [companies, currentCompany]);

  if (similar.length === 0) return null;

  return (
    <section className="container mx-auto px-4 pb-8">
      <h2 className="text-xl font-semibold text-foreground mb-6">Talvez você se interesse</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {similar.map((company) => (
          <CompanyCard
            key={company.id}
            id={company.id}
            title={company.title}
            subtitle={company.subtitle}
            imageUrl={company.image_url}
            city={company.city}
            cities={company.cities}
            segment={company.segment}
            rating={company.rating}
            slug={company.slug}
            businessHours={company.business_hours}
            is24h={company.is_24h}
            planType={company.plan_type}
          />
        ))}
      </div>
    </section>
  );
}

const CompanyPage = () => {
  const { slug } = useParams<{ slug: string }>();

  // Use the optimized useCompany hook that fetches by slug
  const { data: company, isLoading } = useCompany(slug);

  useEffect(() => {
    if (company) {
      trackEvent(company.id, 'page_view');
    }
  }, [company]);

  const handleWhatsAppClick = async () => {
    if (company) {
      await trackEvent(company.id, 'whatsapp_click');
      window.open(
        `https://wa.me/${company.whatsapp_number}?text=Olá! Vi o perfil de vocês na revista e gostaria de mais informações.`,
        '_blank',
      );
    }
  };

  const handleWebsiteClick = async () => {
    if (company?.website_url) {
      await trackEvent(company.id, 'website_click');
      window.open(company.website_url, '_blank');
    }
  };

  const handleGoogleReviewClick = async () => {
    if (company?.google_review_url) {
      await trackEvent(company.id, 'google_review_click');
      window.open(company.google_review_url, '_blank');
    }
  };

  const handleDirectionsClick = async () => {
    if (company?.address) {
      await trackEvent(company.id, 'directions_click');
      const encodedAddress = encodeURIComponent(company.address);
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
    }
  };

  const [shareSuccess, setShareSuccess] = useState(false);

  const handleShare = async () => {
    if (company) {
      await trackEvent(company.id, 'share_click');
      const shareUrl = window.location.href;

      if (navigator.share) {
        try {
          await navigator.share({
            title: company.title,
            text: company.subtitle,
            url: shareUrl,
          });
          setShareSuccess(true);
          setTimeout(() => setShareSuccess(false), 2000);
        } catch (error) {
          // User cancelled
        }
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareSuccess(true);
        toast.success('Link copiado!');
        setTimeout(() => setShareSuccess(false), 2000);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
        <Helmet>
          <title>Empresa não encontrada | NoxaMag</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <h1 className="text-2xl font-bold text-foreground mb-4">Empresa não encontrada</h1>
        <p className="text-muted-foreground mb-8">
          A empresa que você procura não existe ou foi removida.
        </p>
        <Link to="/">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para a página inicial
          </Button>
        </Link>
      </div>
    );
  }

  // Combine subcategory and subcategories for display
  const allSubcategories: string[] = [];
  if (company.subcategory) allSubcategories.push(company.subcategory);
  if (company.subcategories) allSubcategories.push(...company.subcategories);
  const uniqueSubcategories = [...new Set(allSubcategories)];
  const visibleSubcategories = uniqueSubcategories.slice(0, MAX_VISIBLE_SUBCATEGORIES);
  const hiddenCount = uniqueSubcategories.length - MAX_VISIBLE_SUBCATEGORIES;

  const cityName = company.city;
  const segmentName = company.segment;
  const companyName = company.title;

  const citiesAll = company.cities && company.cities.length > 0 ? company.cities : [company.city];
  const mainCity = citiesAll[0] || company.city;
  const additionalCities = citiesAll.slice(1).filter((c) => c && c !== mainCity);

  const companySummary = (company.description || company.subtitle || '').replace(/\s+/g, ' ').trim();
  const descriptionText = `${companyName} - ${segmentName} em ${cityName}. ${companySummary || `Confira contato e informações de ${companyName} na NoxaMag.`}`;
  const pageDescription = descriptionText.length > 160
    ? `${descriptionText.slice(0, 157).trimEnd()}...`
    : descriptionText;
  const pageTitle = `${companyName} | ${segmentName} em ${cityName} | NoxaMag`;
  const pageUrl = `${SITE_URL}/${company.slug}`;
  const imageUrl = company.image_url && /^https?:\/\//i.test(company.image_url)
    ? company.image_url
    : `${SITE_URL}/noxa-logo.svg`;
  const companySocialLinks = Object.values(company.social_media || {}).filter(
    (url): url is string => Boolean(url),
  );

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${pageUrl}#business`,
    name: companyName,
    url: company.website_url || pageUrl,
    image: imageUrl,
    ...(company.description ? { description: company.description } : {}),
    ...(company.whatsapp_number ? { telephone: company.whatsapp_number } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(company.address ? { streetAddress: company.address } : {}),
      addressLocality: cityName,
      addressCountry: 'BR',
    },
    ...(company.latitude != null && company.longitude != null
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: company.latitude,
            longitude: company.longitude,
          },
        }
      : {}),
    ...(company.is_24h
      ? {
          openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            opens: '00:00',
            closes: '23:59',
          },
        }
      : {}),
    ...(companySocialLinks.length > 0 ? { sameAs: companySocialLinks } : {}),
  };

  const categoryUrl = `${SITE_URL}/categoria/${slugify(segmentName)}/${slugify(cityName)}`;
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: `${segmentName} em ${cityName}`, item: categoryUrl },
      { '@type': 'ListItem', position: 3, name: companyName, item: pageUrl },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: pageTitle,
    description: pageDescription,
    url: pageUrl,
    inLanguage: 'pt-BR',
    isPartOf: {
      '@type': 'WebSite',
      name: 'NoxaMag',
      url: SITE_URL,
    },
    mainEntity: { '@id': `${pageUrl}#business` },
  };
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <html lang="pt-BR" />
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta
          name="robots"
          content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        />
        <meta name="geo.region" content="BR" />
        <meta name="geo.placename" content={cityName} />
        {company.latitude != null && company.longitude != null && (
          <>
            <meta name="geo.position" content={`${company.latitude};${company.longitude}`} />
            <meta name="ICBM" content={`${company.latitude}, ${company.longitude}`} />
          </>
        )}
        <meta name="author" content={companyName} />
        <meta name="publisher" content="NoxaMag" />

        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={imageUrl} />
        <meta property="og:image:alt" content={`${companyName} - ${segmentName} em ${cityName}`} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:site_name" content="NoxaMag" />
        <meta property="business:contact_data:street_address" content={company.address || ''} />
        <meta property="business:contact_data:locality" content={cityName} />
        <meta property="business:contact_data:country_name" content="Brazil" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@noxamag" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={imageUrl} />
        <meta name="twitter:image:alt" content={`${companyName} - ${segmentName}`} />

        <link rel="canonical" href={pageUrl} />
        <link rel="alternate" hrefLang="pt-BR" href={pageUrl} />
        <link rel="alternate" hrefLang="x-default" href={pageUrl} />

        <script type="application/ld+json">{JSON.stringify(localBusinessSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(webPageSchema)}</script>
      </Helmet>

      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex items-center relative">
        {/* Botão à esquerda */}
        <Link to="/">
          <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </Link>

        {/* Logo centralizada */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-baseline gap-1">
          <Link to="/">
            <span className="text-3xl font-bold tracking-tighter text-foreground">noxa</span>
          </Link>
          <span className="text-xs font-medium text-muted-foreground -translate-y-1">mag</span>
        </div>
      </header>

      <main className="container mx-auto px-4 pb-12">
        <div className="max-w-4xl mx-auto">
          {/* Hero Image */}
          <div className="relative h-[300px] md:h-[400px] rounded-xl overflow-hidden mb-8">
            <img
              src={company.image_url}
              alt={company.title}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge className="bg-primary/90 text-primary-foreground">{company.segment}</Badge>
                {visibleSubcategories.map((sub) => (
                  <Badge
                    key={sub}
                    variant="outline"
                    className="bg-black/30 text-white border-white/30"
                  >
                    {sub}
                  </Badge>
                ))}
                {hiddenCount > 0 && (
                  <Badge variant="outline" className="bg-black/30 text-white border-white/30">
                    +{hiddenCount}
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{company.title}</h1>
              <p className="text-white/90">{company.subtitle}</p>
            </div>
          </div>

          {/* Info Section */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="flex items-center gap-2 text-muted-foreground flex-wrap">
              <MapPin className="h-5 w-5" />
              <span>{mainCity}</span>
              {additionalCities.length > 0 && (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="ml-2">
                      Cidades atendidas (+{additionalCities.length})
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-primary" />
                        Cidades Atendidas
                      </DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-2 py-2">
                      {[mainCity, ...additionalCities].map((city) => (
                        <div
                          key={city}
                          className="flex items-center gap-3 p-3 rounded-lg bg-muted hover:bg-muted/70 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <MapPin className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium">{city}</span>
                        </div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
            <div className="flex items-center justify-between md:justify-start gap-4">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-foreground">
                  {Number(company.rating).toFixed(1)}
                </span>
                <span className="text-muted-foreground">/ 5.0</span>
              </div>
              <SocialMediaIcons socialMedia={company.social_media || {}} />
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{company.segment}</Badge>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleShare}
                className={`ml-auto transition-colors ${shareSuccess ? 'text-emerald-500' : ''}`}
                title="Compartilhar"
              >
                {shareSuccess ? <Check className="h-5 w-5" /> : <Share2 className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Business Hours */}
          {company.business_hours && Object.keys(company.business_hours).length > 0 && (
            <div className="mb-8">
              <BusinessHoursModal businessHours={company.business_hours} />
            </div>
          )}

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-foreground mb-4">Sobre a empresa</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {company.description}
            </p>
          </div>

          {['premium', 'pro', 'enterprise'].includes(company.plan_type) &&
            company.is_active &&
            company.review_status === 'approved' && (
              <CompanyProductsDisplay companyId={company.id} />
            )}

          {/* Interactive Map */}
          {company.latitude != null && company.longitude != null && (
            <DeferredCompanyMap
              latitude={company.latitude}
              longitude={company.longitude}
              companyName={company.title}
              address={company.address || undefined}
              onDirectionsClick={handleDirectionsClick}
            />
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleWhatsAppClick}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                <FaWhatsapp className="h-5 w-5 mr-2" />
                Entrar em contato via WhatsApp
              </Button>
              {company.website_url && (
                <Button onClick={handleWebsiteClick} variant="outline" className="flex-1">
                  <Globe className="h-5 w-5 mr-2" />
                  Visitar site
                </Button>
              )}
            </div>
            {company.google_review_url && (
              <Button
                onClick={handleGoogleReviewClick}
                variant="outline"
                className="w-full border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <FaGoogle className="h-5 w-5 mr-2" />
                Avaliar no Google
              </Button>
            )}
            {company.address && (
              <Button onClick={handleDirectionsClick} variant="outline" className="w-full">
                <Navigation className="h-5 w-5 mr-2" />
                Como Chegar
              </Button>
            )}
          </div>
        </div>
      </main>

      {/* Similar Companies Suggestion */}
      <SimilarCompanies currentCompany={company} />

      <section className="container mx-auto px-4 pb-8">
        <div className="bg-muted border border-border rounded-xl p-4 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Mais {segmentName} em {cityName}
            </h2>
            <p className="text-sm text-muted-foreground">
              Explore outras opções de {segmentName} próximas a você em {cityName}.
            </p>
          </div>
          <Link to={`/categoria/${slugify(segmentName)}/${slugify(cityName)}`}>
            <Button variant="secondary">Ver mais em {cityName}</Button>
          </Link>
        </div>
      </section>
      {uniqueSubcategories.length > 0 && (
        <section className="container mx-auto px-4 pb-8">
          <div className="border border-border rounded-xl p-4 md:p-6">
            <h3 className="text-base font-semibold text-foreground mb-3">
              Principais serviços em {cityName}
            </h3>
            <div className="flex flex-wrap gap-2">
              {uniqueSubcategories.slice(0, 5).map((sub) => (
                <Link
                  key={sub}
                  to={`/categoria/${slugify(segmentName)}/${slugify(cityName)}?q=${encodeURIComponent(
                    sub,
                  )}`}
                >
                  <Button size="sm" variant="outline">
                    {sub}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default CompanyPage;
