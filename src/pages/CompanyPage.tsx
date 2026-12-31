import { useParams, Link } from 'react-router-dom';
import { useEffect, useState, lazy, Suspense, useMemo, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  Check,
  Film,
  Globe,
  Images,
  Loader2,
  MapPin,
  Navigation,
  Play,
  Share2,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCompany, useCompanies } from '@/hooks/useCompanies';
import { slugify } from '@/lib/slugify';
import { normalizeBrazilianWhatsApp, whatsappUrl } from '@/lib/whatsapp';
import { trackEvent } from '@/hooks/useAnalytics';
import Footer from '@/components/Footer';
import CompanyCard from '@/components/CompanyCard';
import { FaWhatsapp, FaGoogle } from 'react-icons/fa';
import { BusinessHoursModal } from '@/components/BusinessHoursModal';
import { SocialMediaIcons } from '@/components/SocialMediaIcons';
import { CompanyProductsDisplay } from '@/components/CompanyProductsDisplay';
import { CompanyFaqSection } from '@/components/CompanyFaqSection';
import { usePublicCompanyFaqs } from '@/hooks/useCompanyFaqs';
import {
  getCompanyGalleryVideoEmbedUrl,
  getCompanyGalleryVideoThumbnailUrl,
  type CompanyGalleryItem,
} from '@/lib/companyGallery';
import {
  PROFILE_COVER_FOCUS_POSITION,
  getCompanyProfileStyle,
  normalizeCompanyProfileSettings,
  type ProfileSectionId,
} from '@/lib/companyProfileSettings';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

// Lazy load map component for better performance
const CompanyMap = lazy(() => import('@/components/CompanyMap'));

const MAX_VISIBLE_SUBCATEGORIES = 3;
const SITE_URL = 'https://www.noxamag.com';

function CompanyGallerySection({
  items,
  companyName,
}: {
  items: CompanyGalleryItem[];
  companyName: string;
}) {
  const [selectedItem, setSelectedItem] = useState<CompanyGalleryItem | null>(null);

  if (items.length === 0) return null;

  return (
    <section className="mb-8" aria-labelledby="company-gallery-heading">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <Images className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              Um olhar por dentro
            </span>
          </div>
          <h2 id="company-gallery-heading" className="text-2xl font-semibold text-foreground">
            Galeria de fotos e vídeos
          </h2>
        </div>
        <span className="hidden text-sm text-muted-foreground sm:inline">
          {items.length} {items.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {items.map((item, index) => {
          const thumbnailUrl =
            item.type === 'video' ? getCompanyGalleryVideoThumbnailUrl(item.url) : null;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              aria-label={`Visualizar ${item.type === 'image' ? 'foto' : 'vídeo'} ${index + 1}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.type === 'image' ? (
                <img
                  src={item.url}
                  alt={`${companyName}, foto ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : thumbnailUrl ? (
                <img
                  src={thumbnailUrl}
                  alt={`Prévia do vídeo ${index + 1} de ${companyName}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-card text-primary">
                  <Film className="h-10 w-10" />
                </div>
              )}
              {item.type === 'video' && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-white transition-colors group-hover:bg-black/40">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <Dialog
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {selectedItem?.type === 'video' ? 'Vídeo da empresa' : 'Foto da empresa'}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Conteúdo da galeria de {companyName}
            </DialogDescription>
          </DialogHeader>
          {selectedItem?.type === 'image' ? (
            <img
              src={selectedItem.url}
              alt={`${companyName}, foto ampliada`}
              className="max-h-[75vh] w-full rounded-lg bg-muted object-contain"
            />
          ) : selectedItem?.type === 'video' ? (
            <div className="aspect-video overflow-hidden rounded-lg bg-black">
              <iframe
                src={getCompanyGalleryVideoEmbedUrl(selectedItem.url) || undefined}
                title={`Vídeo de ${companyName}`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}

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
            rating={company.google_rating}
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
  const isIndexableCompany = Boolean(
    company &&
      company.is_active &&
      company.review_status === 'approved' &&
      company.plan_type !== 'demo',
  );
  const { data: companyFaqs = [] } = usePublicCompanyFaqs(
    company?.id ?? '',
    isIndexableCompany,
  );

  useEffect(() => {
    if (company) {
      trackEvent(company.id, 'page_view');
    }
  }, [company]);

  const companyWhatsappUrl = company
    ? whatsappUrl(
        company.whatsapp_number,
        'Olá! Vi o perfil de vocês no NoxaMag e gostaria de mais informações.',
      )
    : null;

  const handleWhatsAppClick = async () => {
    if (company && companyWhatsappUrl) {
      await trackEvent(company.id, 'whatsapp_click');
      window.open(companyWhatsappUrl, '_blank', 'noopener,noreferrer');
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
  const shareImage = company.cover_url || company.image_url;
  const imageUrl = shareImage && /^https?:\/\//i.test(shareImage)
    ? shareImage
    : `${SITE_URL}/noxa-logo.svg`;
  const companySocialLinks = Object.values(company.social_media || {}).filter(
    (url): url is string => Boolean(url),
  );
  const profileSettings = normalizeCompanyProfileSettings(company.profile_settings);
  // Capa e logo separadas (editáveis no painel); sem os campos novos,
  // o perfil usa a imagem atual nos dois papéis, como antes.
  const coverUrl = company.cover_url || company.image_url;
  const logoUrl = company.logo_url || null;
  const coverObjectPosition = PROFILE_COVER_FOCUS_POSITION[profileSettings.coverFocus];
  const hasPublicProducts =
    ['premium', 'pro', 'enterprise'].includes(company.plan_type) &&
    company.is_active &&
    company.review_status === 'approved';
  const hasPublicGallery =
    ['premium', 'pro', 'enterprise'].includes(company.plan_type) &&
    company.is_active &&
    company.review_status === 'approved' &&
    company.gallery_items.length > 0;
  const hasCoordinates = company.latitude != null && company.longitude != null;
  const profileBadges = (
    <div className="flex flex-wrap gap-2">
      <Badge className="bg-primary/90 text-primary-foreground">{company.segment}</Badge>
      {visibleSubcategories.map((sub) => (
        <Badge
          key={sub}
          variant="outline"
          className="border-white/30 bg-black/30 text-white"
        >
          {sub}
        </Badge>
      ))}
      {hiddenCount > 0 && (
        <Badge variant="outline" className="border-white/30 bg-black/30 text-white">
          +{hiddenCount}
        </Badge>
      )}
    </div>
  );

  const profileSections: Partial<Record<ProfileSectionId, ReactNode>> = {
    social:
      companySocialLinks.length > 0 && (
        <section className="mb-8" aria-labelledby="company-social-heading">
          <h2 id="company-social-heading" className="mb-4 text-xl font-semibold text-foreground">
            Redes sociais
          </h2>
          <SocialMediaIcons socialMedia={company.social_media || {}} />
        </section>
      ),
    businessHours:
      company.business_hours && Object.keys(company.business_hours).length > 0 && (
        <section className="mb-8" aria-labelledby="company-hours-heading">
          <h2 id="company-hours-heading" className="mb-4 text-xl font-semibold text-foreground">
            Horário de funcionamento
          </h2>
          <BusinessHoursModal businessHours={company.business_hours} />
        </section>
      ),
    description: company.description?.trim() ? (
      <section className="mb-8" aria-labelledby="company-description-heading">
        <h2 id="company-description-heading" className="mb-4 text-xl font-semibold text-foreground">
          Sobre a empresa
        </h2>
        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
          {company.description}
        </p>
      </section>
    ) : null,
    gallery: hasPublicGallery ? (
      <CompanyGallerySection items={company.gallery_items} companyName={company.title} />
    ) : null,
    products: hasPublicProducts ? <CompanyProductsDisplay companyId={company.id} /> : null,
    services:
      uniqueSubcategories.length > 0 ? (
        <section className="mb-8" aria-labelledby="company-services-heading">
          <h2 id="company-services-heading" className="mb-4 text-xl font-semibold text-foreground">
            Serviços
          </h2>
          <ul className="flex flex-wrap gap-2">
            {uniqueSubcategories.map((service) => (
              <li key={service}>
                <Badge variant="secondary" className="px-3 py-1 text-sm">
                  {service}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      ) : null,
    faq: isIndexableCompany ? (
      <CompanyFaqSection companyId={company.id} companyName={company.title} />
    ) : null,
    location:
      hasCoordinates || company.address ? (
        <section className="mb-8" aria-labelledby="company-location-heading">
          <h2 id="company-location-heading" className="mb-4 text-xl font-semibold text-foreground">
            Localização
          </h2>
          {company.address && (
            <p className="mb-4 text-sm text-muted-foreground">{company.address}</p>
          )}
          {hasCoordinates && (
            <Suspense
              fallback={
                <div className="flex h-[300px] items-center justify-center rounded-xl bg-muted md:h-[400px]">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              }
            >
              <CompanyMap
                latitude={company.latitude!}
                longitude={company.longitude!}
                companyName={company.title}
                address={company.address || undefined}
                onDirectionsClick={handleDirectionsClick}
              />
            </Suspense>
          )}
          {company.address && (
            <Button onClick={handleDirectionsClick} variant="outline" className="mt-4">
              <Navigation className="mr-2 h-5 w-5" />
              Como chegar
            </Button>
          )}
        </section>
      ) : null,
    contact: (
      <section className="mb-8 flex flex-col gap-4" aria-label="Contato da empresa">
        <div className="flex flex-col gap-4 sm:flex-row">
          {companyWhatsappUrl && (
            <Button
              onClick={handleWhatsAppClick}
              className="flex-1 bg-green-700 text-white hover:bg-green-800"
            >
              <FaWhatsapp className="mr-2 h-5 w-5" />
              Entrar em contato via WhatsApp
            </Button>
          )}
          {company.website_url && (
            <Button onClick={handleWebsiteClick} variant="outline" className="flex-1">
              <Globe className="mr-2 h-5 w-5" />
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
            <FaGoogle className="mr-2 h-5 w-5" />
            Avaliar no Google
          </Button>
        )}
      </section>
    ),
  };
  const visibleProfileSections = profileSettings.sectionOrder
    .filter((section) => !profileSettings.hiddenSections.includes(section))
    .map((section) => profileSections[section])
    .filter((section): section is ReactNode => Boolean(section));

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${pageUrl}#business`,
    name: companyName,
    url: company.website_url || pageUrl,
    image: imageUrl,
    ...(company.description ? { description: company.description } : {}),
    ...(normalizeBrazilianWhatsApp(company.whatsapp_number)
      ? { telephone: `+${normalizeBrazilianWhatsApp(company.whatsapp_number)}` }
      : {}),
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
    <div className="min-h-screen bg-background" style={getCompanyProfileStyle(profileSettings)}>
      <Helmet>
        <html lang="pt-BR" />
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta
          name="robots"
          content={
            isIndexableCompany
              ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
              : 'noindex, nofollow'
          }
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
        {companyFaqs.length > 0 && (
          <script type="application/ld+json">
            {JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: companyFaqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: { '@type': 'Answer', text: faq.answer },
              })),
            })}
          </script>
        )}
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
          {profileSettings.heroLayout === 'editorial' ? (
            <section className="mb-8 grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-[1.1fr_0.9fr]">
              <div className="relative min-h-[240px] md:min-h-[400px]">
                <img
                  src={coverUrl}
                  alt={company.title}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ objectPosition: coverObjectPosition }}
                />
                {logoUrl && (
                  <img
                    src={logoUrl}
                    alt={`Logo de ${company.title}`}
                    className="absolute bottom-4 left-4 h-16 w-16 rounded-full border-2 border-white bg-white object-contain p-1 shadow-lg"
                  />
                )}
              </div>
              <div className="flex flex-col justify-center p-6 md:p-10">
                <div className="mb-4">{profileBadges}</div>
                <h1 className="mb-2 text-3xl font-bold text-foreground md:text-5xl">
                  {company.title}
                </h1>
                <p className="text-lg text-muted-foreground">{company.subtitle}</p>
                <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  {mainCity}
                </div>
              </div>
            </section>
          ) : profileSettings.heroLayout === 'compact' ? (
            <section className="mb-8 grid overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-[220px_1fr]">
              <div className="relative h-[190px] sm:h-full sm:min-h-[220px]">
                <img
                  src={coverUrl}
                  alt={company.title}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ objectPosition: coverObjectPosition }}
                />
                {logoUrl && (
                  <img
                    src={logoUrl}
                    alt={`Logo de ${company.title}`}
                    className="absolute bottom-3 left-3 h-12 w-12 rounded-full border-2 border-white bg-white object-contain p-1 shadow-lg"
                  />
                )}
              </div>
              <div className="flex flex-col justify-center p-5 md:p-7">
                <div className="mb-3">{profileBadges}</div>
                <h1 className="mb-1 text-2xl font-bold text-foreground md:text-3xl">
                  {company.title}
                </h1>
                <p className="text-sm text-muted-foreground">{company.subtitle}</p>
              </div>
            </section>
          ) : (
            <div className="relative mb-8 h-[300px] overflow-hidden rounded-xl md:h-[400px]">
              <img
                src={coverUrl}
                alt={company.title}
                className="h-full w-full object-cover"
                style={{ objectPosition: coverObjectPosition }}
              />
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt={`Logo de ${company.title}`}
                  className="absolute right-6 top-6 h-16 w-16 rounded-full border-2 border-white bg-white object-contain p-1 shadow-lg md:h-20 md:w-20"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="mb-3">{profileBadges}</div>
                <h1 className="mb-2 text-3xl font-bold text-white md:text-4xl">{company.title}</h1>
                <p className="text-white/90">{company.subtitle}</p>
              </div>
            </div>
          )}

          {/* CTA principal no topo: quem chega pela busca ou pela IA
              chama no WhatsApp sem rolar o perfil inteiro. Só aparece
              com número válido (whatsappUrl retorna null se inválido). */}
          {companyWhatsappUrl && (
            <Button
              onClick={handleWhatsAppClick}
              size="lg"
              className="mb-8 w-full bg-green-700 text-base font-semibold text-white hover:bg-green-800 sm:w-auto sm:min-w-72"
            >
              <FaWhatsapp className="mr-2 h-6 w-6" />
              Chamar no WhatsApp
            </Button>
          )}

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
            {company.google_rating !== null && (
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-foreground">{Number(company.google_rating).toFixed(1).replace('.', ',')} no Google</span>
                {company.google_review_count !== null && <span className="text-muted-foreground">({company.google_review_count} {company.google_review_count === 1 ? 'avaliação' : 'avaliações'})</span>}
              </div>
            )}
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

          {visibleProfileSections}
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

      {profileSettings.floatingWhatsapp && companyWhatsappUrl && (
        <Button
          onClick={handleWhatsAppClick}
          aria-label="Chamar no WhatsApp"
          className="fixed bottom-5 right-5 z-40 h-14 w-14 rounded-full bg-green-700 p-0 text-white shadow-xl hover:bg-green-800 md:hidden"
        >
          <FaWhatsapp className="h-7 w-7" />
        </Button>
      )}

      <Footer />
    </div>
  );
};

export default CompanyPage;
