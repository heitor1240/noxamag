import { useState, useMemo, useEffect, lazy, Suspense } from "react";
import Navbar from "@/components/Navbar";
import CompanyCard from "@/components/CompanyCard";
import Filters from "@/components/Filters";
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

// Lazy load Footer para melhorar performance inicial
const Footer = lazy(() => import("@/components/Footer"));

const CARDS_PER_PAGE = 30;

const Index = () => {
  const { data: companies = [], isLoading } = useCompanies();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedSegment, setSelectedSegment] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Track page view on mount
  useEffect(() => {
    trackPageView();
  }, []);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCity, selectedSegment]);

  const cities = useMemo(() => {
    return Array.from(new Set(companies.map((c) => c.city))).sort();
  }, [companies]);

  const segments = useMemo(() => {
    return Array.from(new Set(companies.map((c) => c.segment))).sort();
  }, [companies]);

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearch =
        searchQuery === "" ||
        company.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCity = selectedCity === "all" || company.city === selectedCity;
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

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>NoxaMag - Guia de Empresas e Serviços | Encontre as Melhores Empresas</title>
        <meta name="description" content={`Encontre ${filteredCompanies.length}+ empresas verificadas: restaurantes, salões, dentistas, oficinas e mais. Avaliações reais e contato direto via WhatsApp.`} />
        <meta name="keywords" content={seoKeywords} />
      </Helmet>

      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      <main className="container mx-auto px-4 py-12">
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
              <div key={i} className="space-y-4">
                <Skeleton className="h-48 w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">
              Nenhuma empresa encontrada com os filtros selecionados.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedCompanies.map((company) => (
                <CompanyCard
                  key={company.id}
                  id={company.id}
                  title={company.title}
                  subtitle={company.subtitle}
                  imageUrl={company.image_url}
                  city={company.city}
                  segment={company.segment}
                  rating={company.rating}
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

      <Suspense fallback={<div className="h-32" />}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default Index;
