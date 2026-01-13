import { useState, useMemo, useEffect, lazy, Suspense, useCallback } from "react";
import Navbar from "@/components/Navbar";
import CompanyCard from "@/components/CompanyCard";
import Filters from "@/components/Filters";
import ScrollToTop from "@/components/ScrollToTop";
import { trackPageView } from "@/hooks/useAnalytics";
import { useCompanies } from "@/hooks/useCompanies";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Helmet } from "react-helmet-async";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

// Lazy load Footer para melhorar performance inicial
const Footer = lazy(() => import("@/components/Footer"));

const CARDS_PER_PAGE = 30;

const Index = () => {
  const { data: companies = [], isLoading } = useCompanies();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedSegment, setSelectedSegment] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [showHero, setShowHero] = useState(() => {
    // Check localStorage to persist hero visibility
    const saved = localStorage.getItem('hideHero');
    return saved !== 'true';
  });

  // Track page view on mount
  useEffect(() => {
    trackPageView();
  }, []);

  const handleCloseHero = useCallback(() => {
    setShowHero(false);
    localStorage.setItem('hideHero', 'true');
  }, []);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCity, selectedSegment]);

  const cities = useMemo(() => {
    const allCities = new Set<string>();
    companies.forEach(c => {
      allCities.add(c.city);
      if (c.cities) c.cities.forEach(city => allCities.add(city));
    });
    return Array.from(allCities).sort();
  }, [companies]);

  const segments = useMemo(() => {
    return Array.from(new Set(companies.map((c) => c.segment))).sort();
  }, [companies]);

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === "" ||
        company.title.toLowerCase().includes(searchLower) ||
        company.subtitle.toLowerCase().includes(searchLower) ||
        company.description.toLowerCase().includes(searchLower) ||
        company.segment.toLowerCase().includes(searchLower) ||
        company.city.toLowerCase().includes(searchLower) ||
        (company.keywords || []).some(k => k.toLowerCase().includes(searchLower)) ||
        (company.subcategories || []).some(s => s.toLowerCase().includes(searchLower)) ||
        (company.cities || []).some(c => c.toLowerCase().includes(searchLower));

      const matchesCity = selectedCity === "all" || 
        company.city === selectedCity || 
        (company.cities && company.cities.includes(selectedCity));
      const matchesSegment = selectedSegment === "all" || company.segment === selectedSegment;

      return matchesSearch && matchesCity && matchesSegment;
    });
  }, [companies, searchQuery, selectedCity, selectedSegment]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredCompanies.length / CARDS_PER_PAGE);
  const startIndex = (currentPage - 1) * CARDS_PER_PAGE;
  const paginatedCompanies = filteredCompanies.slice(startIndex, startIndex + CARDS_PER_PAGE);

  const handleClearFilters = () => {
    setSelectedCity("all");
    setSelectedSegment("all");
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  };

  // Generate dynamic SEO keywords from companies
  const seoKeywords = useMemo(() => {
    const cities = [...new Set(companies.map(c => c.city))];
    const segments = [...new Set(companies.map(c => c.segment))];
    return [...segments.slice(0, 10), ...cities.slice(0, 5)].join(', ');
  }, [companies]);

  const hasActiveFilters = selectedCity !== "all" || selectedSegment !== "all" || searchQuery !== "";

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>NoxaMag - Guia de Empresas e Serviços | Encontre as Melhores Empresas</title>
        <meta name="description" content={`Encontre ${companies.length}+ empresas verificadas: restaurantes, salões, dentistas, oficinas e mais. Avaliações reais e contato direto via WhatsApp.`} />
        <meta name="keywords" content={seoKeywords} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta property="og:title" content="NoxaMag - Guia de Empresas e Serviços" />
        <meta property="og:description" content={`Encontre ${companies.length}+ empresas verificadas com avaliações reais e contato direto via WhatsApp.`} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pt_BR" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="NoxaMag - Guia de Empresas e Serviços" />
      </Helmet>

      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      {/* Hero Section - Premium (Dismissable) */}
      {showHero && (
        <section className="relative py-16 md:py-20 overflow-hidden">
          {/* Close Button */}
          <button
            onClick={handleCloseHero}
            className="absolute top-4 right-4 md:top-6 md:right-6 z-20 p-2 rounded-full bg-muted/50 hover:bg-muted border border-border/50 transition-all duration-200 hover:scale-110 group"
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
                Encontre as{' '}
                <span className="text-gradient">melhores empresas</span>
              </h1>
              
              <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 md:mb-10 leading-relaxed">
                Descubra serviços de qualidade com avaliações reais e contato direto via WhatsApp. 
                Sua próxima escolha certa está aqui.
              </p>
              
              {/* Stats */}
              <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12">
                <div className="text-center">
                  <p className="text-2xl md:text-4xl font-bold text-gradient">{companies.length}+</p>
                  <p className="text-xs md:text-sm text-muted-foreground mt-1">Empresas</p>
                </div>
                <div className="w-px h-10 md:h-12 bg-border" />
                <div className="text-center">
                  <p className="text-2xl md:text-4xl font-bold text-gradient">{cities.length}</p>
                  <p className="text-xs md:text-sm text-muted-foreground mt-1">Cidades</p>
                </div>
                <div className="w-px h-10 md:h-12 bg-border" />
                <div className="text-center">
                  <p className="text-2xl md:text-4xl font-bold text-gradient">{segments.length}</p>
                  <p className="text-xs md:text-sm text-muted-foreground mt-1">Categorias</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      
      <main className="container mx-auto px-4 py-8">
        <Filters
          selectedCity={selectedCity}
          selectedSegment={selectedSegment}
          onCityChange={setSelectedCity}
          onSegmentChange={setSelectedSegment}
          onClearFilters={handleClearFilters}
          cities={cities}
          segments={segments}
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="relative h-[320px] rounded-xl overflow-hidden">
                <Skeleton className="absolute inset-0" />
                <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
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
                ? "Tente ajustar os filtros ou buscar por outro termo"
                : "Ainda não há empresas cadastradas"}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={handleClearFilters}>
                Limpar filtros
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Results count when filtered */}
            {hasActiveFilters && (
              <p className="text-sm text-muted-foreground mb-4">
                {filteredCompanies.length} {filteredCompanies.length === 1 ? "resultado encontrado" : "resultados encontrados"}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedCompanies.map((company, index) => (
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
                  index={index}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="mt-12" aria-label="Paginação de empresas">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        aria-disabled={currentPage === 1}
                      />
                    </PaginationItem>
                    
                    {getPageNumbers().map((page, index) => (
                      <PaginationItem key={index}>
                        {page === "..." ? (
                          <span className="px-4 py-2 text-muted-foreground">...</span>
                        ) : (
                          <PaginationLink
                            onClick={() => handlePageChange(page as number)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                            aria-label={`Página ${page}`}
                            aria-current={currentPage === page ? "page" : undefined}
                          >
                            {page}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}
                    
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        aria-disabled={currentPage === totalPages}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
                
                <p className="text-center text-sm text-muted-foreground mt-4">
                  Mostrando {startIndex + 1} - {Math.min(startIndex + CARDS_PER_PAGE, filteredCompanies.length)} de {filteredCompanies.length} empresas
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
