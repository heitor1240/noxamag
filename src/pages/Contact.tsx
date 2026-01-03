import { Helmet } from "react-helmet-async";
import { ArrowLeft, Mail, Phone, MapPin, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Footer from "@/components/Footer";
import { FaWhatsapp, FaInstagram, FaFacebook, FaLinkedin } from "react-icons/fa";

const Contact = () => {
  const whatsappNumber = "5547992094044";
  const email = "contato@noxa.com.br";
  
  const handleWhatsAppClick = () => {
    window.open(`https://wa.me/${whatsappNumber}?text=Olá! Gostaria de mais informações.`, "_blank");
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Contato - Noxa Mag</title>
        <meta name="description" content="Entre em contato com a Noxa Mag. Estamos aqui para ajudar você a encontrar as melhores empresas e serviços." />
        <meta name="robots" content="index, follow" />
      </Helmet>

      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <Link to="/">
          <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </Link>
      </header>

      <main className="container mx-auto px-4 pb-12">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Entre em Contato
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Estamos aqui para ajudar você a impulsionar seu negócio. 
              Entre em contato conosco e descubra como podemos trabalhar juntos.
            </p>
          </div>

          {/* Contact Cards Grid */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {/* WhatsApp Card */}
            <Card className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer" onClick={handleWhatsAppClick}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 bg-green-500/10 rounded-lg">
                    <FaWhatsapp className="h-6 w-6 text-green-500" />
                  </div>
                  WhatsApp
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-2">Fale conosco pelo WhatsApp</p>
                <p className="text-lg font-medium text-foreground">+55 47 99209-4044</p>
              </CardContent>
            </Card>

            {/* Email Card */}
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                  E-mail
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-2">Envie um e-mail para nós</p>
                <a 
                  href={`mailto:${email}`}
                  className="text-lg font-medium text-foreground hover:text-primary transition-colors"
                >
                  {email}
                </a>
              </CardContent>
            </Card>

            {/* Location Card */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 bg-blue-500/10 rounded-lg">
                    <MapPin className="h-6 w-6 text-blue-500" />
                  </div>
                  Localização
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-2">Nossa sede</p>
                <p className="text-foreground">Santa Catarina, Brasil</p>
              </CardContent>
            </Card>

            {/* Hours Card */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 bg-amber-500/10 rounded-lg">
                    <Clock className="h-6 w-6 text-amber-500" />
                  </div>
                  Horário de Atendimento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-2">Segunda a Sexta</p>
                <p className="text-foreground">8h às 18h</p>
              </CardContent>
            </Card>
          </div>

          {/* About Section */}
          <Card className="bg-card border-border mb-12">
            <CardHeader>
              <CardTitle className="text-2xl">Sobre a Noxa Mag</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                A Noxa Mag é uma plataforma digital que conecta pessoas às melhores empresas 
                e serviços da região. Nossa missão é facilitar a descoberta de negócios 
                locais de qualidade e ajudar empresas a alcançarem mais clientes.
              </p>
              <p>
                Se você é uma empresa e deseja fazer parte do nosso catálogo, entre em contato 
                conosco! Oferecemos soluções personalizadas para aumentar a visibilidade 
                do seu negócio e atrair novos clientes.
              </p>
            </CardContent>
          </Card>

          {/* Social Media */}
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Siga-nos nas Redes Sociais
            </h2>
            <div className="flex justify-center gap-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors"
              >
                <FaInstagram className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors"
              >
                <FaFacebook className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors"
              >
                <FaLinkedin className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
              </a>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-12 text-center">
            <Button
              onClick={handleWhatsAppClick}
              size="lg"
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <FaWhatsapp className="h-5 w-5 mr-2" />
              Falar pelo WhatsApp
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;