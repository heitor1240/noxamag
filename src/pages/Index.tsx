import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/Navbar";
import CompanyCard from "@/components/CompanyCard";
import CompanyDialog from "@/components/CompanyDialog";
import Filters from "@/components/Filters";
import Footer from "@/components/Footer";
import { trackPageView } from "@/hooks/useAnalytics";
import { companies } from "@/data/companies";
const Index = () => {
  const [selectedCompany, setSelectedCompany] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedSegment, setSelectedSegment] = useState("all");

  // Track page view on mount
  useEffect(() => {
    trackPageView();
  }, []);

  const cities = useMemo(() => {
    return Array.from(new Set(companies.map((c) => c.city))).sort();
  }, []);

  const segments = useMemo(() => {
    return Array.from(new Set(companies.map((c) => c.segment))).sort();
  }, []);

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
  }, [searchQuery, selectedCity, selectedSegment]);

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

        {filteredCompanies.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">
              Nenhuma empresa encontrada com os filtros selecionados.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company, index) => {
              const originalIndex = companies.findIndex((c) => c.title === company.title);
              return (
                <CompanyCard
                  key={originalIndex}
                  title={company.title}
                  subtitle={company.subtitle}
                  imageUrl={company.imageUrl}
                  city={company.city}
                  segment={company.segment}
                  rating={company.rating}
                  onClick={() => setSelectedCompany(originalIndex)}
                />
              );
            })}
          </div>
        )}
      </main>

      <Footer />

      {/* Dialog da empresa selecionada */}
      {selectedCompany !== null && (
        <CompanyDialog
          open={selectedCompany !== null}
          onOpenChange={(open) => !open && setSelectedCompany(null)}
          title={companies[selectedCompany].title}
          subtitle={companies[selectedCompany].subtitle}
          description={companies[selectedCompany].description}
          imageUrl={companies[selectedCompany].imageUrl}
          rating={companies[selectedCompany].rating}
          whatsappNumber={companies[selectedCompany].whatsappNumber}
          websiteUrl={companies[selectedCompany].websiteUrl} // ← passa só se existir
        />
      )}
    </div>
  );
};

export default Index;