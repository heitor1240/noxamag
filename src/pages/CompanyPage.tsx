import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, Star, Globe, MapPin, Loader2, Navigation, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCompanies } from "@/hooks/useCompanies";
import { slugify } from "@/lib/slugify";
import { trackEvent } from "@/hooks/useAnalytics";
import Footer from "@/components/Footer";
import { FaWhatsapp, FaGoogle } from "react-icons/fa";
import { BusinessHoursModal } from "@/components/BusinessHoursModal";
import { SocialMediaIcons } from "@/components/SocialMediaIcons";
import { toast } from "sonner";

const MAX_VISIBLE_SUBCATEGORIES = 3;

const CompanyPage = () => {
  const { companySlug, segmentSlug, citySlug } = useParams<{
    companySlug: string;
    segmentSlug: string;
    citySlug: string;
  }>();

  const { data: companies = [], isLoading } = useCompanies();

  const company = companies.find(
    (c) =>
      slugify(c.title) === companySlug &&
      slugify(c.segment) === segmentSlug &&
      slugify(c.city) === citySlug
  );

  useEffect(() => {
    if (company) {
      trackEvent(company.id, "page_view");
    }
  }, [company]);

  const handleWhatsAppClick = async () => {
    if (company) {
      await trackEvent(company.id, "whatsapp_click");
      window.open(
        `https://wa.me/${company.whatsapp_number}?text=Olá! Vi o perfil de vocês na revista e gostaria de mais informações.`,
        "_blank"
      );
    }
  };

  const handleWebsiteClick = async () => {
    if (company?.website_url) {
      await trackEvent(company.id, "website_click");
      window.open(company.website_url, "_blank");
    }
  };

  const handleGoogleReviewClick = async () => {
    if (company?.google_review_url) {
      await trackEvent(company.id, "google_review_click");
      window.open(company.google_review_url, "_blank");
    }
  };

  const handleDirectionsClick = async () => {
    if (company?.address) {
      await trackEvent(company.id, "directions_click");
      const encodedAddress = encodeURIComponent(company.address);
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, "_blank");
    }
  };

  const handleShare = async () => {
    if (company) {
      await trackEvent(company.id, "share_click");
      const shareUrl = window.location.href;

      if (navigator.share) {
        try {
          await navigator.share({
            title: company.title,
            text: company.subtitle,
            url: shareUrl,
          });
        } catch (error) {
          // User cancelled or error
          console.log("Share cancelled");
        }
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Link copiado para a área de transferência!");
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

  const pageTitle = `${company.title} - ${company.segment} em ${company.city} | NoxaMag`;
  const pageDescription = company.description.length > 150
    ? company.description.substring(0, 150) + "... Contato via WhatsApp!"
    : company.description + " Contato via WhatsApp!";
  const pageUrl = `https://www.noxamag.com.br/${slugify(company.title)}/${slugify(company.segment)}/${slugify(company.city)}`;

  // Enhanced keywords for SEO
  const allKeywords = [
    company.title,
    company.segment,
    company.city,
    ...(company.keywords || []), 
    ...uniqueSubcategories,
    `${company.segment} ${company.city}`,
    `melhor ${company.segment}`,
    `${company.segment} perto de mim`
  ];
  const keywords = allKeywords.join(", ");

  // Schema.org LocalBusiness JSON-LD
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": pageUrl,
    "name": company.title,
    "description": company.description,
    "image": company.image_url,
    "url": pageUrl,
    "telephone": company.whatsapp_number,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": company.city,
      "addressRegion": company.city,
      "addressCountry": "BR"
    },
    ...(company.latitude && company.longitude && {
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": company.latitude,
        "longitude": company.longitude
      }
    }),
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": company.rating,
      "bestRating": "5",
      "worstRating": "1",
      "reviewCount": "50"
    },
    "priceRange": "$$",
    "openingHoursSpecification": company.is_24h ? {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      "opens": "00:00",
      "closes": "23:59"
    } : undefined,
    "sameAs": Object.values(company.social_media || {}).filter(Boolean),
    "potentialAction": {
      "@type": "CommunicateAction",
      "target": `https://wa.me/${company.whatsapp_number}`
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Início",
        "item": "https://www.noxamag.com.br/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": company.segment,
        "item": `https://www.noxamag.com.br/?segment=${slugify(company.segment)}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": company.city,
        "item": `https://www.noxamag.com.br/?city=${slugify(company.city)}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": company.title,
        "item": pageUrl
      }
    ]
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <html lang="pt-BR" />
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta name="googlebot" content="index, follow, max-image-preview:large" />
        {keywords && <meta name="keywords" content={keywords} />}
        
        {/* Geographic */}
        <meta name="geo.region" content="BR" />
        <meta name="geo.placename" content={company.city} />

        {/* Open Graph - Enhanced */}
        <meta property="og:title" content={`${company.title} - ${company.segment} ⭐ ${company.rating}/5`} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={company.image_url} />
        <meta property="og:image:alt" content={`${company.title} - ${company.segment} em ${company.city}`} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="business.business" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:site_name" content="NoxaMag" />
        <meta property="business:contact_data:locality" content={company.city} />
        <meta property="business:contact_data:country_name" content="Brazil" />

        {/* Twitter Card - Enhanced */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@noxamag" />
        <meta name="twitter:title" content={`${company.title} - ${company.segment} ⭐`} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={company.image_url} />
        <meta name="twitter:image:alt" content={company.title} />

        {/* Canonical URL */}
        <link rel="canonical" href={pageUrl} />
        <link rel="alternate" hrefLang="pt-BR" href={pageUrl} />
        <link rel="alternate" hrefLang="x-default" href={pageUrl} />

        {/* Schema.org Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(localBusinessSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      </Helmet>

      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex items-center relative">
        {/* Botão à esquerda */}
        <Link to="/">
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </Link>

        {/* Logo centralizada */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-baseline gap-1">
          <Link to="/">
            <h1 className="text-3xl font-bold tracking-tighter text-foreground">
              noxa
            </h1>
          </Link>
          <span className="text-xs font-medium text-muted-foreground -translate-y-1">
            mag
          </span>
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
                <Badge className="bg-primary/90 text-primary-foreground">
                  {company.segment}
                </Badge>
                {visibleSubcategories.map((sub) => (
                  <Badge key={sub} variant="outline" className="bg-black/30 text-white border-white/30">
                    {sub}
                  </Badge>
                ))}
                {hiddenCount > 0 && (
                  <Badge variant="outline" className="bg-black/30 text-white border-white/30">
                    +{hiddenCount}
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {company.title}
              </h1>
              <p className="text-white/90">{company.subtitle}</p>
            </div>
          </div>

          {/* Info Section */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="flex items-center gap-2 text-muted-foreground flex-wrap">
              <MapPin className="h-5 w-5" />
              <span>
                {company.cities?.length > 0
                  ? company.cities.join(", ")
                  : company.city}
              </span>
            </div>
            <div className="flex items-center justify-between md:justify-start gap-4">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-medium text-foreground">{Number(company.rating).toFixed(1)}</span>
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
                className="ml-auto"
                title="Compartilhar"
              >
                <Share2 className="h-5 w-5" />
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
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{company.description}</p>
          </div>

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
                <Button
                  onClick={handleWebsiteClick}
                  variant="outline"
                  className="flex-1"
                >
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
              <Button
                onClick={handleDirectionsClick}
                variant="outline"
                className="w-full"
              >
                <Navigation className="h-5 w-5 mr-2" />
                Como Chegar
              </Button>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CompanyPage;
