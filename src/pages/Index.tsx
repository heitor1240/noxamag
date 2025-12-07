import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/Navbar";
import CompanyCard from "@/components/CompanyCard";
import CompanyDialog from "@/components/CompanyDialog";
import Filters from "@/components/Filters";
import Footer from "@/components/Footer";
import { trackPageView } from "@/hooks/useAnalytics";
import company1 from "@/assets/company-1.jpg";
import company2 from "@/assets/company-2.jpg";
import company3 from "@/assets/company-3.jpg";
import company4 from "@/assets/company-4.jpg";
import company5 from "@/assets/company-5.jpg";
import company6 from "@/assets/company-6.jpg";
interface Company {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  rating: number;
  whatsappNumber: string;
  city: string;
  segment: string;
  websiteUrl?: string; // ← Agora é opcional
}

const companies: Company[] = [
  {
    title: "GV360",
    subtitle: "Agência especializada em SEO",
    description: "A GV360 é uma agência digital com mais de 10 anos de experiência em otimização para mecanismos de busca...",
    imageUrl: company1,
    rating: 5.0,
    whatsappNumber: "5547992094044",
    city: "Campo Mourão",
    segment: "Marketing Digital",
  },
  {
    title: "RV Moveis Planejados",
    subtitle: "AQUILO QUE VOCÊ QUER — DO JEITO QUE VOCÊ GOSTA.",
    description: "A RV Móveis Planejados nasceu da paixão por criar ambientes únicos e funcionais. Com dedicação e compromisso com a excelência, conquistamos a confiança de centenas de clientes em Campo Mourão e região. Cada projeto é desenvolvido com atenção aos mínimos detalhes, desde o projeto 3D até a instalação final, garantindo que o resultado supere as expectativas.",
    imageUrl: company2,
    rating: 5.0,
    whatsappNumber: "5544998043831",
    city: "Campo Mourão",
    segment: "Moveis Planejados",
    websiteUrl: "https://rv.moveisplanejadospr.com.br",
  },
  {
    title: "Tech Solutions",
    subtitle: "Desenvolvimento de software personalizado",
    description: "A Tech Solutions é referência em desenvolvimento de software sob medida...",
    imageUrl: company3,
    rating: 4.7,
    whatsappNumber: "5511977777777",
    city: "São Paulo",
    segment: "Tecnologia",
    // websiteUrl não adicionado → botão não aparece
  },
  {
    title: "Consult Pro",
    subtitle: "Consultoria estratégica empresarial",
    description: "A Consult Pro oferece consultoria estratégica para empresas que desejam crescer...",
    imageUrl: company4,
    rating: 4.6,
    whatsappNumber: "5511966666666",
    city: "Belo Horizonte",
    segment: "Consultoria",
    websiteUrl: "https://consultpro.com.br",
  },
  {
    title: "E-Commerce Plus",
    subtitle: "Soluções completas para vendas online",
    description: "A E-Commerce Plus é especializada em criar e gerenciar lojas virtuais...",
    imageUrl: company5,
    rating: 4.8,
    whatsappNumber: "5511955555555",
    city: "São Paulo",
    segment: "E-commerce",
  },
  {
    title: "Startup Lab",
    subtitle: "Aceleração e inovação de negócios",
    description: "O Startup Lab é um hub de inovação que acelera startups...",
    imageUrl: company6,
    rating: 4.9,
    whatsappNumber: "5511944444444",
    city: "Rio de Janeiro",
    segment: "Inovação",
    websiteUrl: "https://startuplab.com.br",
  },
];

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