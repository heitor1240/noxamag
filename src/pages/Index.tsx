import { useState } from "react";
import Navbar from "@/components/Navbar";
import CompanyCard from "@/components/CompanyCard";
import CompanyDialog from "@/components/CompanyDialog";
import Footer from "@/components/Footer";
import company1 from "@/assets/company-1.jpg";
import company2 from "@/assets/company-2.jpg";
import company3 from "@/assets/company-3.jpg";
import company4 from "@/assets/company-4.jpg";
import company5 from "@/assets/company-5.jpg";
import company6 from "@/assets/company-6.jpg";

const companies = [
  {
    title: "GV360",
    subtitle: "Agência especializada em SEO",
    description: "A GV360 é uma agência digital com mais de 10 anos de experiência em otimização para mecanismos de busca. Nossa equipe de especialistas desenvolve estratégias personalizadas que aumentam a visibilidade online e geram resultados mensuráveis. Trabalhamos com empresas de todos os tamanhos, desde startups até grandes corporações, oferecendo soluções completas em SEO técnico, conteúdo otimizado e link building.",
    imageUrl: company1,
    rating: 4.8,
    whatsappNumber: "5511999999999",
  },
  {
    title: "Studio Criativo",
    subtitle: "Design e branding de alto impacto",
    description: "O Studio Criativo transforma marcas através do design inovador e estratégias de branding memoráveis. Com uma equipe multidisciplinar de designers, ilustradores e estrategistas, criamos identidades visuais únicas que conectam emocionalmente com o público. Nossos projetos incluem branding completo, design de embalagens, materiais impressos e experiências digitais impactantes.",
    imageUrl: company2,
    rating: 4.9,
    whatsappNumber: "5511988888888",
  },
  {
    title: "Tech Solutions",
    subtitle: "Desenvolvimento de software personalizado",
    description: "A Tech Solutions é referência em desenvolvimento de software sob medida para empresas que buscam soluções tecnológicas de ponta. Utilizamos as mais modernas tecnologias e metodologias ágeis para criar aplicações web, mobile e sistemas empresariais robustos. Nossa abordagem centrada no usuário garante produtos que realmente atendem às necessidades do negócio.",
    imageUrl: company3,
    rating: 4.7,
    whatsappNumber: "5511977777777",
  },
  {
    title: "Consult Pro",
    subtitle: "Consultoria estratégica empresarial",
    description: "A Consult Pro oferece consultoria estratégica para empresas que desejam crescer de forma sustentável. Com metodologias comprovadas e experiência em diversos setores, ajudamos organizações a identificar oportunidades, otimizar processos e implementar mudanças efetivas. Nossa abordagem prática e orientada a resultados já transformou centenas de negócios.",
    imageUrl: company4,
    rating: 4.6,
    whatsappNumber: "5511966666666",
  },
  {
    title: "E-Commerce Plus",
    subtitle: "Soluções completas para vendas online",
    description: "A E-Commerce Plus é especializada em criar e gerenciar lojas virtuais de alto desempenho. Oferecemos desde o desenvolvimento da plataforma até estratégias de marketing digital, logística e análise de dados. Nossa missão é maximizar as vendas online dos nossos clientes através de tecnologia de ponta e expertise em e-commerce.",
    imageUrl: company5,
    rating: 4.8,
    whatsappNumber: "5511955555555",
  },
  {
    title: "Startup Lab",
    subtitle: "Aceleração e inovação de negócios",
    description: "O Startup Lab é um hub de inovação que acelera startups e empresas em fase de crescimento. Oferecemos mentoria especializada, networking com investidores, infraestrutura completa e programas de aceleração customizados. Nossa comunidade colaborativa fomenta a inovação e ajuda empreendedores a transformar ideias em negócios de sucesso.",
    imageUrl: company6,
    rating: 4.9,
    whatsappNumber: "5511944444444",
  },
];

const Index = () => {
  const [selectedCompany, setSelectedCompany] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company, index) => (
            <CompanyCard
              key={index}
              title={company.title}
              subtitle={company.subtitle}
              imageUrl={company.imageUrl}
              onClick={() => setSelectedCompany(index)}
            />
          ))}
        </div>
      </main>

      <Footer />

      {/* Dialogs */}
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
        />
      )}
    </div>
  );
};

export default Index;
