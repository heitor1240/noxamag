import { useState, useMemo, useEffect, lazy, Suspense, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import CompanyCard from '@/components/CompanyCard';
import CompanyCardSkeleton from '@/components/CompanyCardSkeleton';
import Filters from '@/components/Filters';
import ScrollToTop from '@/components/ScrollToTop';
import { trackPageView } from '@/hooks/useAnalytics';
import { useCompanies, Company } from '@/hooks/useCompanies';
import { useGeolocation } from '@/hooks/useGeolocation';
import { getStateForCity, STATE_NAMES, sortPtBr } from '@/lib/brazilStates';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Search, X, MapPin, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import BannerAd from '@/components/ads/BannerAd';
import InFeedAd from '@/components/ads/InFeedAd';
import { AD_SLOTS } from '@/config/adsense';

// Lazy load Footer para melhorar performance inicial
const Footer = lazy(() => import('@/components/Footer'));

const CARDS_PER_PAGE = 30;

const Index = () => {
  const { data: companies = [], isLoading } = useCompanies();
  const initializedFromQuery = useRef(false);
  const {
    latitude,
    longitude,
    loading: geoLoading,
    error: geoError,
    permissionDenied,
    requestPermission,
    calculateDistance,
  } = useGeolocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedSegment, setSelectedSegment] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortByDistance, setSortByDistance] = useState(false);
  const [showHero, setShowHero] = useState(() => {
    // Check localStorage to persist hero visibility
    const saved = localStorage.getItem('hideHero');
    return saved !== 'true';
  });

  // Track page view on mount
  useEffect(() => {
    trackPageView();
  }, []);

  // Read initial filters from URL
  useEffect(() => {
    if (initializedFromQuery.current) return;
    const url = new URL(window.location.href);
    const pageParam = url.searchParams.get('page');
    const stateParam = url.searchParams.get('state');
    const cityParam = url.searchParams.get('city');
    const segmentParam = url.searchParams.get('segment');
    const qParam = url.searchParams.get('q');
    if (pageParam) {
      const parsed = parseInt(pageParam, 10);
      if (!isNaN(parsed) && parsed > 0) setCurrentPage(parsed);
    }
    if (stateParam) setSelectedState(stateParam);
    if (cityParam) setSelectedCity(cityParam);
    if (segmentParam) setSelectedSegment(segmentParam);
    if (qParam) setSearchQuery(qParam);
    initializedFromQuery.current = true;
  }, []);

  // Request geolocation on mount (if not already granted)
  useEffect(() => {
    const hasAskedBefore = localStorage.getItem('geoAsked');
    if (!hasAskedBefore && !latitude) {
      // Delay to not overwhelm user immediately
      const timer = setTimeout(() => {
        requestPermission();
        localStorage.setItem('geoAsked', 'true');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [latitude, requestPermission]);

  // Enable sort by distance when location is available
  useEffect(() => {
    if (latitude && longitude) {
      setSortByDistance(true);
    }
  }, [latitude, longitude]);

  const handleCloseHero = useCallback(() => {
    setShowHero(false);
    localStorage.setItem('hideHero', 'true');
  }, []);

  const handleEnableLocation = useCallback(() => {
    requestPermission();
    toast.info('Solicitando permissão de localização...');
  }, [requestPermission]);

  // Reset to page 1 and sync URL when filters change
  useEffect(() => {
    if (!initializedFromQuery.current) return;
    setCurrentPage(1);
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    if (searchQuery) url.searchParams.set('q', searchQuery); else url.searchParams.delete('q');
    if (selectedState !== 'all') url.searchParams.set('state', selectedState); else url.searchParams.delete('state');
    if (selectedCity !== 'all') url.searchParams.set('city', selectedCity); else url.searchParams.delete('city');
    if (selectedSegment !== 'all') url.searchParams.set('segment', selectedSegment); else url.searchParams.delete('segment');
    window.history.replaceState({}, '', url.toString());
  }, [searchQuery, selectedState, selectedCity, selectedSegment]);

  // Todas as cidades (normalizadas, sem duplicatas por espaços)
  const allCities = useMemo(() => {
    const set = new Set<string>();
    companies.forEach((c) => {
      if (c.city) set.add(c.city.trim());
      if (c.cities) c.cities.forEach((city) => city && set.add(city.trim()));
    });
    return Array.from(set).sort(sortPtBr);
  }, [companies]);

  // Estados disponíveis a partir das cidades cadastradas
  const states = useMemo(() => {
    const set = new Set<string>();
    allCities.forEach((city) => {
      const uf = getStateForCity(city);
      if (uf) set.add(uf);
    });
    return Array.from(set).sort((a, b) =>
      sortPtBr(STATE_NAMES[a] || a, STATE_NAMES[b] || b),
    );
  }, [allCities]);

  // Cidades exibidas no filtro (limitadas ao estado selecionado)
  const cities = useMemo(() => {
    if (selectedState === 'all') return allCities;
    return allCities.filter((city) => getStateForCity(city) === selectedState);
  }, [allCities, selectedState]);

  const segments = useMemo(() => {
    const set = new Set<string>();
    companies.forEach((c) => c.segment && set.add(c.segment.trim()));
    return Array.from(set).sort(sortPtBr);
  }, [companies]);

  const handleStateChange = useCallback((state: string) => {
    setSelectedState(state);
    setSelectedCity('all');
  }, []);

  const filteredCompanies = useMemo(() => {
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
    let filtered = companies.filter((company) => {
      const q = searchQuery;
      const matchesSearch =
        q === '' ||
        matchesString(q, company.title) ||
        matchesString(q, company.subtitle) ||
        matchesString(q, company.description) ||
        matchesString(q, company.segment) ||
        matchesString(q, company.city) ||
        (company.keywords || []).some((k) => matchesString(q, k)) ||
        (company.subcategories || []).some((s) => matchesString(q, s)) ||
        (company.cities || []).some((c) => matchesString(q, c));

      const companyCities = [company.city, ...(company.cities || [])]
        .filter(Boolean)
        .map((c) => c.trim());

      const matchesCity = selectedCity === 'all' || companyCities.includes(selectedCity);
      const matchesState =
        selectedState === 'all' ||
        companyCities.some((c) => getStateForCity(c) === selectedState);
      const matchesSegment =
        selectedSegment === 'all' || company.segment?.trim() === selectedSegment;

      return matchesSearch && matchesState && matchesCity && matchesSegment;
    });

    // Sort by distance if location is available
    if (sortByDistance && latitude && longitude) {
      filtered = filtered
        .map((company) => {
          const distance =
            company.latitude && company.longitude
              ? calculateDistance(company.latitude, company.longitude)
              : null;
          return { ...company, distance };
        })
        .sort((a, b) => {
          // Companies with coordinates come first, sorted by distance
          if (a.distance !== null && b.distance !== null) {
            return a.distance - b.distance;
          }
          if (a.distance !== null) return -1;
          if (b.distance !== null) return 1;
          // Maintain original order for companies without coordinates
          return 0;
        }) as Company[];
    }

    return filtered;
  }, [
    companies,
    searchQuery,
    selectedState,
    selectedCity,
    selectedSegment,
    sortByDistance,
    latitude,
    longitude,
    calculateDistance,
  ]);


  // Pagination calculations
  const totalPages = Math.ceil(filteredCompanies.length / CARDS_PER_PAGE);
  const startIndex = (currentPage - 1) * CARDS_PER_PAGE;
  const paginatedCompanies = filteredCompanies.slice(startIndex, startIndex + CARDS_PER_PAGE);

  // Clamp page when filters or data change
  useEffect(() => {
    if (totalPages === 0) return;
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
      updateUrlParams({ page: String(totalPages) });
    } else if (currentPage < 1) {
      setCurrentPage(1);
      updateUrlParams({ page: '1' });
    }
  }, [currentPage, totalPages]);

  const handleClearFilters = () => {
    setSelectedState('all');
    setSelectedCity('all');
    setSelectedSegment('all');
    setSearchQuery('');
    setCurrentPage(1);
    window.history.replaceState({}, '', window.location.pathname);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    updateUrlParams({ page: String(page) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateUrlParams = (updates: Record<string, string>) => {
    const url = new URL(window.location.href);
    // Always sync all filter state
    if (searchQuery && !('q' in updates)) url.searchParams.set('q', searchQuery);
    else if (!searchQuery) url.searchParams.delete('q');
    if (selectedCity !== 'all' && !('city' in updates)) url.searchParams.set('city', selectedCity);
    else if (selectedCity === 'all') url.searchParams.delete('city');
    if (selectedSegment !== 'all' && !('segment' in updates)) url.searchParams.set('segment', selectedSegment);
    else if (selectedSegment === 'all') url.searchParams.delete('segment');
    // Apply explicit updates
    for (const [key, value] of Object.entries(updates)) {
      if (value && value !== 'all' && value !== '1') url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState({}, '', url.toString());
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const hasActiveFilters =
    selectedState !== 'all' || selectedCity !== 'all' || selectedSegment !== 'all' || searchQuery !== '';

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>NoxaMag | Encontre empresas e serviços perto de você</title>
        <meta
          name="description"
          content="Encontre empresas e serviços por categoria e cidade. Consulte perfis, localização e formas de contato com negócios locais."
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href="https://www.noxamag.com/" />
        <link rel="alternate" hrefLang="pt-BR" href="https://www.noxamag.com/" />
        <link rel="alternate" hrefLang="pt" href="https://www.noxamag.com/" />
        <link rel="alternate" hrefLang="x-default" href="https://www.noxamag.com/" />
        <meta property="og:title" content="NoxaMag | Encontre empresas e serviços perto de você" />
        <meta
          property="og:description"
          content="Encontre empresas e serviços por categoria e cidade. Consulte perfis, localização e formas de contato."
        />
        <meta property="og:url" content="https://www.noxamag.com/" />
        <meta property="og:image" content="https://www.noxamag.com/noxa-logo.svg" />
        <meta property="og:image:alt" content="NoxaMag - Guia de Empresas" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pt_BR" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="NoxaMag | Encontre empresas e serviços perto de você" />
        <meta name="twitter:image" content="https://www.noxamag.com/noxa-logo.svg" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'NoxaMag',
            url: 'https://www.noxamag.com',
            description:
              'Encontre empresas e serviços por categoria e cidade. Consulte perfis, localização e formas de contato.',
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: 'https://www.noxamag.com/?q={search_term_string}',
              },
              'query-input': 'required name=search_term_string',
            },
          })}
        </script>
      </Helmet>

      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Hero Section - Premium (Dismissable) */}
      {showHero && (
        <section className="relative py-16 md:py-20 overflow-hidden">
          {/* Close Button */}
          <button
            onClick={handleCloseHero}
            className="absolute top-3 right-3 md:top-5 md:right-5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-muted/50 hover:bg-muted border border-border/50 transition-all duration-200 hover:scale-110 group"
            aria-label="Fechar introdução"
          >
            <X className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
          </button>

          {/* Background effects */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6 md:mb-8">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-sm font-medium text-primary">Guia #1 de empresas</span>
              </div>

              <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 md:mb-6">
                Encontre as <span className="text-gradient">melhores empresas</span>
              </h1>

              <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 md:mb-10 leading-relaxed">
                Descubra serviços de qualidade com avaliações reais e contato direto via WhatsApp.
                Sua próxima escolha certa está aqui.
              </p>

              {/* Stats: números reais do banco; sem empresas carregadas,
                  os contadores não aparecem (nada de "0 Empresas"). */}
              {!isLoading && companies.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12">
                <div className="text-center">
                  <p className="text-2xl md:text-4xl font-bold text-gradient">
                    {companies.length}+
                  </p>
                  <p className="text-xs md:text-sm text-muted-foreground mt-1">Empresas</p>
                </div>
                <div className="w-px h-10 md:h-12 bg-border" />
                <div className="text-center">
                  <p className="text-2xl md:text-4xl font-bold text-gradient">{allCities.length}</p>
                  <p className="text-xs md:text-sm text-muted-foreground mt-1">Cidades</p>
                </div>
                <div className="w-px h-10 md:h-12 bg-border" />
                <div className="text-center">
                  <p className="text-2xl md:text-4xl font-bold text-gradient">{segments.length}</p>
                  <p className="text-xs md:text-sm text-muted-foreground mt-1">Categorias</p>
                </div>
              </div>
              )}

              {/* CTA Button */}
              <div className="mt-8 flex flex-col items-center justify-center gap-3 md:mt-10 sm:flex-row">
                <Button
                  size="lg"
                  onClick={() => {
                    handleCloseHero();
                    document.querySelector('main')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="h-auto min-h-11 w-full whitespace-normal px-6 py-2.5 text-center text-base bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/30 glow-primary sm:w-auto sm:px-8"
                >
                  Explorar Empresas
                </Button>
                <Link to="/planos" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="h-auto min-h-11 w-full whitespace-normal px-6 py-2.5 text-center text-base sm:w-auto sm:px-8">
                    Tenho uma empresa: quero aparecer
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Top Banner Ad */}
      <div className="container mx-auto px-4 pt-4">
        <BannerAd adSlot={AD_SLOTS.HOME_TOP_BANNER} position="top" />
      </div>

      <main className="container mx-auto px-4 py-8">
        {/* Location & Filters Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <Filters
            selectedState={selectedState}
            selectedCity={selectedCity}
            selectedSegment={selectedSegment}
            onStateChange={handleStateChange}
            onCityChange={setSelectedCity}
            onSegmentChange={setSelectedSegment}
            onClearFilters={handleClearFilters}
            states={states}
            cities={cities}
            segments={segments}
          />

          {/* Geolocation Toggle */}
          <div className="flex items-center gap-2">
            {latitude && longitude ? (
              <Button
                variant={sortByDistance ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortByDistance(!sortByDistance)}
                className="gap-2"
              >
                <Navigation className={`h-4 w-4 ${sortByDistance ? 'animate-pulse' : ''}`} />
                <span className="hidden sm:inline">
                  {sortByDistance ? 'Ordenando por proximidade' : 'Ordenar por proximidade'}
                </span>
                <span className="sm:hidden">{sortByDistance ? 'Próximas' : 'Proximidade'}</span>
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={handleEnableLocation}
                disabled={geoLoading}
                className="gap-2"
              >
                {geoLoading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span className="hidden sm:inline">Localizando...</span>
                  </>
                ) : (
                  <>
                    <MapPin className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {permissionDenied ? 'Localização bloqueada' : 'Usar minha localização'}
                    </span>
                    <span className="sm:hidden">Localizar</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Location status indicator */}
        {sortByDistance && latitude && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Mostrando empresas mais próximas de você</span>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <CompanyCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-6">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Nenhuma empresa encontrada</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              {hasActiveFilters
                ? 'Tente ajustar os filtros ou buscar por outro termo'
                : 'Ainda não há empresas cadastradas'}
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              {hasActiveFilters && (
                <Button variant="outline" onClick={handleClearFilters}>
                  Limpar filtros
                </Button>
              )}
              <Link to="/planos">
                <Button>Cadastre sua empresa no NoxaMag</Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Results count when filtered */}
            {hasActiveFilters && (
              <p className="text-sm text-muted-foreground mb-4">
                {filteredCompanies.length}{' '}
                {filteredCompanies.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedCompanies.flatMap((company, index) => {
                const elements = [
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
                  />,
                ];

                // In-Feed Ad after every 9 cards
                if ((index + 1) % 9 === 0 && index !== paginatedCompanies.length - 1) {
                  elements.push(
                    <InFeedAd key={`ad-${company.id}`} adSlot={AD_SLOTS.HOME_IN_FEED} />,
                  );
                }

                return elements;
              })}
            </div>

            {/* Bottom Banner Ad */}
            <BannerAd adSlot={AD_SLOTS.HOME_BOTTOM_BANNER} position="bottom" className="mt-8" />

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="mt-12" aria-label="Paginação de empresas">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                        className={
                          currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'
                        }
                        aria-disabled={currentPage === 1}
                      />
                    </PaginationItem>

                    {getPageNumbers().map((page, index) => (
                      <PaginationItem key={index}>
                        {page === '...' ? (
                          <span className="px-4 py-2 text-muted-foreground">...</span>
                        ) : (
                          <PaginationLink
                            onClick={() => handlePageChange(page as number)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                            aria-label={`Página ${page}`}
                            aria-current={currentPage === page ? 'page' : undefined}
                          >
                            {page}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}

                    <PaginationItem>
                      <PaginationNext
                        onClick={() =>
                          currentPage < totalPages && handlePageChange(currentPage + 1)
                        }
                        className={
                          currentPage === totalPages
                            ? 'pointer-events-none opacity-50'
                            : 'cursor-pointer'
                        }
                        aria-disabled={currentPage === totalPages}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>

                <p className="text-center text-sm text-muted-foreground mt-4">
                  Mostrando {startIndex + 1} -{' '}
                  {Math.min(startIndex + CARDS_PER_PAGE, filteredCompanies.length)} de{' '}
                  {filteredCompanies.length} empresas
                </p>
              </nav>
            )}
          </>
        )}
      </main>

      <ScrollToTop />

      <Suspense fallback={<div className="h-32" />}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default Index;
