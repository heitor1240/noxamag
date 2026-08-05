import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useCompanies } from '@/hooks/useCompanies';
import CompanyCard from '@/components/CompanyCard';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useState } from 'react';
import { ArrowLeft, Building2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const CategoryPage = () => {
  const { segmentSlug, citySlug } = useParams<{ segmentSlug: string; citySlug: string }>();
  const { data: companies = [], isLoading } = useCompanies();
  const initialQ =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('q') || ''
      : '';
  const [searchQuery, setSearchQuery] = useState(initialQ);

  // Decode slugs
  const segment = segmentSlug?.replace(/-/g, ' ') || '';
  const city = citySlug?.replace(/-/g, ' ') || '';

  const normalize = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const tokenize = (s: string) => normalize(s).split(/\s+/).filter(Boolean);
  const dist = (a: string, b: string) => {
    const m = a.length;
    const n = b.length;
    if (Math.abs(m - n) > 1) return 2;
    const dp: number[] = Array(n + 1)
      .fill(0)
      .map((_, j) => j);
    for (let i = 1, prevDiag = 0; i <= m; i++) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= n; j++) {
        const temp = dp[j];
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
        prev = temp;
      }
    }
    return dp[n];
  };
  const matchesString = (q: string, target: string) => {
    if (!q) return true;
    const nq = normalize(q);
    const nt = normalize(target);
    if (nt.includes(nq)) return true;
    const qTokens = tokenize(q);
    const tTokens = tokenize(target);
    for (const qt of qTokens) {
      if (qt.length >= 4) {
        for (const tt of tTokens) {
          if (Math.min(qt.length, tt.length) >= 4 && dist(qt, tt) <= 1) return true;
        }
      }
    }
    return false;
  };
  const filteredCompanies = companies.filter((company) => {
    const matchesSegment = normalize(company.segment) === normalize(segment);
    const matchesCity =
      normalize(company.city) === normalize(city) ||
      (company.cities || []).some((c) => normalize(c) === normalize(city));
    const q = searchQuery;
    const matchesSearch =
      q === '' ||
      matchesString(q, company.title) ||
      matchesString(q, company.subtitle) ||
      matchesString(q, company.description) ||
      matchesString(q, company.segment) ||
      (company.keywords || []).some((k) => matchesString(q, k)) ||
      (company.subcategories || []).some((s) => matchesString(q, s));

    return matchesSegment && matchesCity && matchesSearch;
  });

  // Capitalize for display
  const segmentDisplay = segment
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const cityDisplay = city
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  // SEO
  const pageTitle = `${segmentDisplay} em ${cityDisplay} | Melhores Empresas - NoxaMag`;
  const pageDescription = `Encontre as melhores empresas de ${segmentDisplay} em ${cityDisplay}. Veja avaliações, contatos via WhatsApp, endereços e horários de funcionamento. Lista atualizada em 2026.`;
  const keywords = [
    `${segmentDisplay} ${cityDisplay}`,
    `melhor ${segmentDisplay} ${cityDisplay}`,
    `${segmentDisplay} perto de mim`,
    `empresas de ${segmentDisplay}`,
    `${segmentDisplay} telefone`,
    `${segmentDisplay} whatsapp`,
    `onde encontrar ${segmentDisplay} em ${cityDisplay}`,
  ].join(', ');

  // JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${segmentDisplay} em ${cityDisplay}`,
    description: pageDescription,
    numberOfItems: filteredCompanies.length,
    itemListElement: filteredCompanies.slice(0, 10).map((company, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'LocalBusiness',
        name: company.title,
        description: company.subtitle,
        image: company.image_url,
        address: {
          '@type': 'PostalAddress',
          addressLocality: company.city,
          addressCountry: 'BR',
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: company.rating,
          bestRating: '5',
          ratingCount: Math.floor(Math.random() * 50) + 10,
        },
      },
    })),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Início',
        item: 'https://noxamag.com',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: segmentDisplay,
        item: `https://noxamag.com/categoria/${segmentSlug}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: cityDisplay,
        item: `https://noxamag.com/categoria/${segmentSlug}/${citySlug}`,
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="keywords" content={keywords} />
        <meta name="robots" content="index, follow" />
        <link
          rel="canonical"
          href={`https://www.noxamag.com.br/categoria/${segmentSlug}/${citySlug}`}
        />
        <link
          rel="alternate"
          hrefLang="pt-BR"
          href={`https://www.noxamag.com.br/categoria/${segmentSlug}/${citySlug}`}
        />
        <link
          rel="alternate"
          hrefLang="pt"
          href={`https://www.noxamag.com.br/categoria/${segmentSlug}/${citySlug}`}
        />
        <link
          rel="alternate"
          hrefLang="x-default"
          href={`https://www.noxamag.com.br/categoria/${segmentSlug}/${citySlug}`}
        />

        {/* Open Graph */}
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content="website" />
        <meta
          property="og:url"
          content={`https://www.noxamag.com.br/categoria/${segmentSlug}/${citySlug}`}
        />
        <meta property="og:locale" content="pt_BR" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />

        {/* JSON-LD */}
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbJsonLd)}</script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

        <main className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-primary transition-colors">
              Início
            </Link>
            <span>/</span>
            <span className="text-foreground">{segmentDisplay}</span>
            <span>/</span>
            <span className="text-foreground">{cityDisplay}</span>
          </nav>

          {/* Header */}
          <div className="mb-8">
            <Link to="/">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>

            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              {segmentDisplay} em {cityDisplay}
            </h1>
            <p className="text-muted-foreground flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Building2 className="w-4 h-4" />
                {filteredCompanies.length} empresas encontradas
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {cityDisplay}
              </span>
            </p>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-[340px] rounded-2xl" />
              ))}
            </div>
          )}

          {/* Companies Grid */}
          {!isLoading && filteredCompanies.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCompanies.map((company) => (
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
          )}

          {/* Empty State */}
          {!isLoading && filteredCompanies.length === 0 && (
            <div className="text-center py-16">
              <Building2 className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Nenhuma empresa encontrada
              </h2>
              <p className="text-muted-foreground mb-6">
                Não encontramos empresas de {segmentDisplay} em {cityDisplay}.
              </p>
              <Link to="/">
                <Button>Ver todas as empresas</Button>
              </Link>
            </div>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
};

export default CategoryPage;
