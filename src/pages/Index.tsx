import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/Navbar";
import CompanyCard from "@/components/CompanyCard";
import Filters from "@/components/Filters";
import Footer from "@/components/Footer";
import { trackPageView } from "@/hooks/useAnalytics";
import { useCompanies } from "@/hooks/useCompanies";
import { Skeleton } from "@/components/ui/skeleton";

const Index = () => {
  const { data: companies = [], isLoading } = useCompanies();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedSegment, setSelectedSegment] = useState("all");

  // Track page view on mount
  useEffect(() => {
    trackPageView();
  }, []);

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

  const handleClearFilters = () => {
    setSelectedCity("all");
    setSelectedSegment("all");
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-background">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company) => (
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
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Index;