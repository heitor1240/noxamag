import Navbar from "@/components/Navbar";
import CompanyCard from "@/components/CompanyCard";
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
    imageUrl: company1,
  },
  {
    title: "Studio Criativo",
    subtitle: "Design e branding de alto impacto",
    imageUrl: company2,
  },
  {
    title: "Tech Solutions",
    subtitle: "Desenvolvimento de software personalizado",
    imageUrl: company3,
  },
  {
    title: "Consult Pro",
    subtitle: "Consultoria estratégica empresarial",
    imageUrl: company4,
  },
  {
    title: "E-Commerce Plus",
    subtitle: "Soluções completas para vendas online",
    imageUrl: company5,
  },
  {
    title: "Startup Lab",
    subtitle: "Aceleração e inovação de negócios",
    imageUrl: company6,
  },
];

const Index = () => {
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
            />
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
