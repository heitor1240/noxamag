import { useParams, Link } from 'react-router-dom';
import { useEffect, useState, lazy, Suspense, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Star, Globe, MapPin, Loader2, Navigation, Share2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCompany, useCompanies } from '@/hooks/useCompanies';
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

// Similar companies component
function SimilarCompanies({
  currentCompany,
}: {
  currentCompany: import('@/hooks/useCompanies').Company;
}) {
  const { data: companies = [] } = useCompanies();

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

  // Enhanced SEO titles and descriptions for maximum search visibility
  const cityName = company.city;
  const segmentName = company.segment;
  const companyName = company.title;

  const citiesAll = company.cities && company.cities.length > 0 ? company.cities : [company.city];
  const mainCity = citiesAll[0] || company.city;
  const additionalCities = citiesAll.slice(1).filter((c) => c && c !== mainCity);

  // Multiple title variations for different search intents
  const pageTitle = `${companyName} | Melhor ${segmentName} em ${cityName} ⭐ ${Number(company.rating).toFixed(1)}/5 | NoxaMag`;

  // Rich description with call-to-action and location
  const shortDesc =
    company.description.length > 120
      ? company.description.substring(0, 120) + '...'
      : company.description;
  const pageDescription = `${companyName} - ${segmentName} em ${cityName}. ${shortDesc} ⭐ Avaliação ${Number(company.rating).toFixed(1)}/5. Contato via WhatsApp. Encontre os melhores serviços na NoxaMag!`;

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://www.noxamag.com.br';
  const pageUrl = `${origin}/${company.slug}`;

  // Comprehensive keywords for maximum search coverage
  const allKeywords = [
    // Company specific
    companyName,
    `${companyName} ${cityName}`,
    `${companyName} telefone`,
    `${companyName} whatsapp`,
    `${companyName} contato`,
    `${companyName} endereço`,
    `${companyName} horário`,
    `${companyName} avaliação`,

    // Segment + City combinations
    segmentName,
    `${segmentName} ${cityName}`,
    `${segmentName} em ${cityName}`,
    `melhor ${segmentName} ${cityName}`,
    `melhor ${segmentName} em ${cityName}`,
    `${segmentName} perto de mim`,
    `${segmentName} mais próximo`,
    `${segmentName} aberto agora`,
    `${segmentName} 24 horas`,
    `${segmentName} delivery`,
    `${segmentName} online`,
    `${segmentName} barato`,
    `${segmentName} qualidade`,
    `${segmentName} recomendado`,
    `${segmentName} top`,
    `${segmentName} confiável`,

    // Location variations
    cityName,
    `empresas ${cityName}`,
    `serviços ${cityName}`,
    `onde encontrar ${segmentName}`,
    `procurando ${segmentName}`,

    // Subcategories and keywords from company
    ...uniqueSubcategories,
    ...(company.keywords || []),

    // Action keywords
    `contratar ${segmentName}`,
    `orçamento ${segmentName}`,
    `preço ${segmentName}`,
    `valor ${segmentName}`,

    // Brazil specific
    `${segmentName} brasil`,
    `${segmentName} br`,
  ];
  const keywords = [...new Set(allKeywords)].join(', ');

  // Schema.org LocalBusiness - Enhanced for better ranking
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': pageUrl,
    name: companyName,
    alternateName: `${companyName} - ${segmentName}`,
    description: company.description,
    keywords,
    knowsAbout: [...uniqueSubcategories, ...(company.keywords || [])],
    image: {
      '@type': 'ImageObject',
      url: company.image_url,
      width: 1200,
      height: 630,
    },
    logo: company.image_url,
    url: pageUrl,
    telephone: company.whatsapp_number,
    email: `contato@${slugify(companyName)}.com.br`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.address || '',
      addressLocality: cityName,
      addressRegion: cityName,
      addressCountry: 'BR',
      postalCode: '',
    },
    ...(company.latitude &&
      company.longitude && {
        geo: {
          '@type': 'GeoCoordinates',
          latitude: company.latitude,
          longitude: company.longitude,
        },
      }),
    aggregateRating: company.rating
      ? {
          '@type': 'AggregateRating',
          ratingValue: Number(company.rating).toFixed(1),
        }
      : undefined,
    priceRange: '$$',
    currenciesAccepted: 'BRL',
    paymentAccepted: 'Dinheiro, Cartão de Crédito, Cartão de Débito, PIX',
    areaServed: {
      '@type': 'City',
      name: cityName,
      addressCountry: 'BR',
    },
    serviceArea: {
      '@type': 'GeoCircle',
      geoMidpoint:
        company.latitude && company.longitude
          ? {
              '@type': 'GeoCoordinates',
              latitude: company.latitude,
              longitude: company.longitude,
            }
          : undefined,
      geoRadius: '50000',
    },
    openingHoursSpecification: company.is_24h
      ? {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59',
        }
      : undefined,
    sameAs: Object.values(company.social_media || {}).filter(Boolean),
    potentialAction: [
      {
        '@type': 'CommunicateAction',
        target: `https://wa.me/${company.whatsapp_number}`,
        name: 'Contato via WhatsApp',
      },
      {
        '@type': 'ViewAction',
        target: pageUrl,
        name: `Ver ${companyName}`,
      },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `Serviços de ${segmentName}`,
      itemListElement: uniqueSubcategories.map((sub, index) => ({
        '@type': 'Offer',
        position: index + 1,
        itemOffered: {
          '@type': 'Service',
          name: sub,
          provider: {
            '@type': 'LocalBusiness',
            name: companyName,
          },
        },
      })),
    },
  };

  // FAQ Schema for the company
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Qual o telefone/WhatsApp de ${companyName}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `O WhatsApp de ${companyName} é ${company.whatsapp_number}. Você pode entrar em contato diretamente pelo link: wa.me/${company.whatsapp_number}`,
        },
      },
      {
        '@type': 'Question',
        name: `Onde fica ${companyName}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${companyName} está localizada em ${cityName}${company.address ? `, no endereço: ${company.address}` : ''}. Acesse o perfil completo para ver como chegar.`,
        },
      },
      {
        '@type': 'Question',
        name: `${companyName} é boa? Qual a avaliação?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Sim! ${companyName} possui avaliação de ${Number(company.rating).toFixed(1)} de 5 estrelas. É uma das melhores opções de ${segmentName} em ${cityName}.`,
        },
      },
      {
        '@type': 'Question',
        name: `Quais serviços ${companyName} oferece?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${companyName} oferece serviços de ${segmentName}${uniqueSubcategories.length > 0 ? `, incluindo: ${uniqueSubcategories.join(', ')}` : ''}. ${company.description.substring(0, 100)}...`,
        },
      },
      {
        '@type': 'Question',
        name: `${companyName} funciona 24 horas?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: company.is_24h
            ? `Sim! ${companyName} funciona 24 horas por dia, 7 dias por semana.`
            : `${companyName} possui horário de funcionamento específico. Acesse o perfil para ver os horários detalhados.`,
        },
      },
    ],
  };

  // Service Schema
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${segmentName} - ${companyName}`,
    description: company.description,
    provider: {
      '@type': 'LocalBusiness',
      name: companyName,
      image: company.image_url,
    },
    areaServed: {
      '@type': 'City',
      name: cityName,
    },
    serviceType: segmentName,
    category: uniqueSubcategories.join(', ') || segmentName,
  };

  // Product Schema (for discoverability)
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${segmentName} em ${cityName} - ${companyName}`,
    description: company.description,
    image: company.image_url,
    brand: {
      '@type': 'Brand',
      name: companyName,
    },
    aggregateRating: company.rating
      ? {
          '@type': 'AggregateRating',
          ratingValue: Number(company.rating).toFixed(1),
        }
      : undefined,
    offers: {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      priceCurrency: 'BRL',
      seller: {
        '@type': 'Organization',
        name: companyName,
      },
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Início',
        item: 'https://www.noxamag.com.br/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: segmentName,
        item: `https://www.noxamag.com.br/?segment=${slugify(segmentName)}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: cityName,
        item: `https://www.noxamag.com.br/?city=${slugify(cityName)}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: companyName,
        item: pageUrl,
      },
    ],
  };

  // WebPage Schema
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
      url: 'https://www.noxamag.com.br',
    },
    about: {
      '@type': 'LocalBusiness',
      name: companyName,
    },
    mainEntity: {
      '@type': 'LocalBusiness',
      name: companyName,
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', 'h2', '.description'],
    },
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
        <meta
          name="googlebot"
          content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        />
        <meta name="bingbot" content="index, follow" />
        <meta name="keywords" content={keywords} />

        {/* Geographic & Location */}
        <meta name="geo.region" content="BR" />
        <meta name="geo.placename" content={cityName} />
        {company.latitude && company.longitude && (
          <>
            <meta name="geo.position" content={`${company.latitude};${company.longitude}`} />
            <meta name="ICBM" content={`${company.latitude}, ${company.longitude}`} />
          </>
        )}
        <meta name="DC.coverage" content={`${cityName}, Brasil`} />

        {/* Language & Localization */}
        <meta httpEquiv="content-language" content="pt-BR" />
        <meta name="language" content="Portuguese" />
        <meta name="audience" content="all" />
        <meta name="distribution" content="global" />

        {/* Author & Publisher */}
        <meta name="author" content={companyName} />
        <meta name="publisher" content="NoxaMag" />
        <meta name="copyright" content={`${companyName} - NoxaMag`} />

        {/* Open Graph - Enhanced for Social Sharing */}
        <meta
          property="og:title"
          content={`${companyName} | Melhor ${segmentName} em ${cityName} ⭐ ${Number(company.rating).toFixed(1)}/5`}
        />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={company.image_url} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={`${companyName} - ${segmentName} em ${cityName}`} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="business.business" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:locale:alternate" content="en_US" />
        <meta property="og:locale:alternate" content="es_ES" />
        <meta property="og:site_name" content="NoxaMag - Guia de Empresas do Brasil" />
        <meta property="business:contact_data:street_address" content={company.address || ''} />
        <meta property="business:contact_data:locality" content={cityName} />
        <meta property="business:contact_data:region" content={cityName} />
        <meta property="business:contact_data:country_name" content="Brazil" />
        <meta property="business:contact_data:phone_number" content={company.whatsapp_number} />
        <meta property="place:location:latitude" content={company.latitude?.toString() || ''} />
        <meta property="place:location:longitude" content={company.longitude?.toString() || ''} />

        {/* Twitter Card - Enhanced */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@noxamag" />
        <meta name="twitter:creator" content="@noxamag" />
        <meta name="twitter:title" content={`${companyName} | ${segmentName} em ${cityName} ⭐`} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={company.image_url} />
        <meta name="twitter:image:alt" content={`${companyName} - ${segmentName}`} />
        <meta name="twitter:label1" content="Avaliação" />
        <meta name="twitter:data1" content={`${Number(company.rating).toFixed(1)}/5 ⭐`} />
        <meta name="twitter:label2" content="Localização" />
        <meta name="twitter:data2" content={cityName} />

        {/* Canonical URL & Hreflang */}
        <link rel="canonical" href={pageUrl} />
        <link rel="alternate" hrefLang="pt-BR" href={pageUrl} />
        <link rel="alternate" hrefLang="pt" href={pageUrl} />
        <link rel="alternate" hrefLang="x-default" href={pageUrl} />

        {/* Preconnect for performance */}
        <link rel="preconnect" href="https://www.google.com" />
        <link rel="preconnect" href="https://wa.me" />

        {/* Schema.org Structured Data - Multiple schemas for maximum visibility */}
        <script type="application/ld+json">{JSON.stringify(localBusinessSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(serviceSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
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
            <h1 className="text-3xl font-bold tracking-tighter text-foreground">noxa</h1>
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
          {company.latitude && company.longitude && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-foreground mb-4">Localização</h2>
              <Suspense
                fallback={
                  <div className="h-[300px] md:h-[400px] rounded-xl bg-muted animate-pulse flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                }
              >
                <CompanyMap
                  latitude={company.latitude}
                  longitude={company.longitude}
                  companyName={company.title}
                  address={company.address || undefined}
                  onDirectionsClick={handleDirectionsClick}
                />
              </Suspense>
            </div>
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
