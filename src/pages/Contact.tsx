import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Mail, Phone, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';
import { FaWhatsapp, FaInstagram, FaLinkedin } from 'react-icons/fa';

const Contact = () => {
  const [openForm, setOpenForm] = useState(false);

  const whatsappNumber = '5547992094044';
  const email = 'agencia.gv360@gmail.com';

  const handleWhatsAppClick = () => {
    window.open(
      `https://wa.me/${whatsappNumber}?text=Olá! Gostaria de mais informações.`,
      '_blank',
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Contato Profissional | Noxa Mag</title>
        <meta
          name="description"
          content="Fale com a Noxa Mag e leve sua empresa para o próximo nível. Atendimento profissional, rápido e estratégico."
        />
        <meta property="og:title" content="Contato | Noxa Mag" />
        <meta
          property="og:description"
          content="Fale com a Noxa Mag e acelere seu posicionamento digital."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.noxamag.com/contato" />
        <meta property="og:image" content="/noxa-logo.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contato | Noxa Mag" />
        <meta
          name="twitter:description"
          content="Entre em contato para crescer com confiança na web."
        />
        <meta name="twitter:image" content="/noxa-logo.svg" />
      </Helmet>

      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <Link to="/">
          <Button variant="ghost">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </Link>
      </header>

      {/* HERO */}
      <section className="container mx-auto px-4 pt-12 pb-20">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Vamos conversar sobre seu projeto
          </h1>
          <p className="text-lg text-muted-foreground">
            Se você quer mais visibilidade, mais clientes e uma presença digital profissional, fale
            com a Noxa Mag.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" className="h-12 px-8" onClick={() => setOpenForm(true)}>
              Solicitar contato
            </Button>

            <Button size="lg" variant="outline" className="h-12 px-8" onClick={handleWhatsAppClick}>
              <FaWhatsapp className="mr-2 h-5 w-5 text-green-500" />
              WhatsApp direto
            </Button>
          </div>
        </div>
      </section>

      {/* INFO GRID */}
      <section className="container mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-4 gap-6">
          <InfoCard
            icon={<Phone />}
            title="Telefone / WhatsApp"
            content="+55 47 99209-4044"
            href={`https://wa.me/${whatsappNumber}?text=Olá! Gostaria de mais informações sobre o NoxaMag.`}
          />
          <InfoCard icon={<Mail />} title="E-mail" content={email} href={`mailto:${email}`} />
          <InfoCard icon={<MapPin />} title="Localização" content="Paraná, Brasil" />
          <InfoCard icon={<Clock />} title="Atendimento" content="Seg. a Sex. — 8h às 18h" />
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section className="container mx-auto px-4 pb-24 text-center">
        <h2 className="text-xl font-semibold mb-6">Conecte-se com a Noxa Mag</h2>

        <div className="flex justify-center gap-6">
          <SocialIcon href="https://instagram.com/noxamag/">
            <FaInstagram />
          </SocialIcon>

          {/*<SocialIcon href="https://linkedin.com">
            <FaLinkedin />
          </SocialIcon>*/}
        </div>
      </section>

      <Footer />

      {/* MODAL FORM */}
      <ContactForm open={openForm} onOpenChange={setOpenForm} />
    </div>
  );
};

export default Contact;

/* ---------- COMPONENTS AUX ---------- */

const InfoCard = ({
  icon,
  title,
  content,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  content: string;
  href?: string;
}) => (
  <Card className="border-border">
    <CardContent className="p-6 space-y-3">
      <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      {href ? (
        <a
          href={href}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel="noopener noreferrer"
          className="block break-all text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          {content}
        </a>
      ) : (
        <p className="text-muted-foreground text-sm">{content}</p>
      )}
    </CardContent>
  </Card>
);

const SocialIcon = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="p-4 rounded-full border border-border hover:border-primary transition-colors text-muted-foreground hover:text-primary"
  >
    {children}
  </a>
);
