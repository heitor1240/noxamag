import { Helmet } from "react-helmet-async";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";

const About = () => {
    return (
        <div className="min-h-screen bg-background">
            <Helmet>
                <title>Sobre Nós | Noxa Mag</title>
                <meta
                    name="description"
                    content="A Noxa Mag é uma plataforma digital que conecta pessoas a empresas confiáveis, fortalecendo marcas e impulsionando negócios."
                />
            </Helmet>

            {/* HERO INSTITUCIONAL */}
            <section className="container mx-auto px-4 pt-28 pb-24">
                <div className="max-w-4xl mx-auto text-center space-y-6">
                    <span className="text-sm uppercase tracking-widest text-primary font-medium">
                        Sobre a Noxa Mag
                    </span>

                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                        Construímos conexões confiáveis entre pessoas e empresas
                    </h1>

                    <p className="text-lg text-muted-foreground">
                        Atuamos como uma ponte estratégica entre negócios que valorizam
                        qualidade e pessoas que buscam confiança, clareza e bons serviços.
                    </p>
                </div>
            </section>

            {/* MANIFESTO */}
            <section className="container mx-auto px-4 pb-24">
                <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-5">
                        <div className="relative inline-block">
                            {/* Glow de fundo */}
                            <div className="absolute -inset-3 rounded-xl bg-gradient-to-r from-primary/30 via-primary/20 to-transparent blur-2xl opacity-70" />

                            <h2 className="relative text-3xl font-bold">
                                Nosso posicionamento
                            </h2>
                        </div>


                        <p className="text-muted-foreground">
                            Acreditamos que presença digital não é apenas estar online, mas
                            comunicar com clareza, transmitir confiança e gerar valor real.
                        </p>

                        <p className="text-muted-foreground">
                            A Noxa Mag nasceu para organizar, destacar e valorizar empresas que
                            fazem um trabalho sério. Nosso papel é dar visibilidade a quem
                            realmente entrega qualidade.
                        </p>
                    </div>

                    <Card className="border-border">
                        <CardContent className="p-8 space-y-4">
                            <p className="text-lg font-medium">
                                Não promovemos quantidade. Promovemos credibilidade.
                            </p>

                            <p className="text-muted-foreground">
                                Cada empresa presente na Noxa Mag passa por critérios de
                                posicionamento, identidade e profissionalismo. Isso garante uma
                                experiência melhor para quem busca e mais valor para quem
                                anuncia.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* O QUE FAZEMOS */}
            <section className="container mx-auto px-4 pb-24">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-12">
                        O que fazemos
                    </h2>

                    <div className="grid md:grid-cols-3 gap-6">
                        <ServiceCard
                            title="Curadoria de empresas"
                            text="Selecionamos negócios que demonstram comprometimento, estrutura e boa reputação."
                        />
                        <ServiceCard
                            title="Visibilidade estratégica"
                            text="Oferecemos presença digital organizada, clara e com foco em conversão."
                        />
                        <ServiceCard
                            title="Conexões qualificadas"
                            text="Facilitamos o encontro entre empresas e clientes com real interesse."
                        />
                    </div>
                </div>
            </section>

            {/* MISSÃO VISÃO VALORES */}
            <section className="container mx-auto px-4 pb-28">
                <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6">
                    <PrincipleCard
                        title="Missão"
                        text="Fortalecer empresas por meio de presença digital confiável e conexões relevantes."
                    />
                    <PrincipleCard
                        title="Visão"
                        text="Ser referência como plataforma que valoriza negócios sérios e bem posicionados."
                    />
                    <PrincipleCard
                        title="Valores"
                        text="Transparência, responsabilidade, qualidade, ética e compromisso com resultados."
                    />
                </div>
            </section>

            {/* CTA EXECUTIVO */}
            <section className="container mx-auto px-4 pb-32 text-center">
                <div className="max-w-3xl mx-auto space-y-6">
                    <h2 className="text-3xl font-bold">
                        Sua empresa merece estar bem posicionada
                    </h2>

                    <p className="text-muted-foreground">
                        Se você valoriza imagem, profissionalismo e crescimento sustentável,
                        a Noxa Mag pode ser o próximo passo.
                    </p>
                    <br /><br />
                    <Link to="/contato">
                        <Button size="lg" className="h-12 px-8">
                            Entrar em contato
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default About;

/* ---------- COMPONENTES ---------- */

const ServiceCard = ({ title, text }: { title: string; text: string }) => (
    <div className="relative">
        {/* Glow de fundo */}
        <div className="absolute -inset-1 rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent blur-2xl opacity-70" />

        {/* Card real */}
        <Card className="relative border-border bg-background">
            <CardContent className="p-6 space-y-3">
                <h3 className="font-semibold text-lg">{title}</h3>
                <p className="text-muted-foreground text-sm">{text}</p>
            </CardContent>
        </Card>
    </div>
);


const PrincipleCard = ({ title, text }: { title: string; text: string }) => (
    <Card className="border-border">
        <CardContent className="p-6 space-y-3">
            <h3 className="font-semibold text-lg">{title}</h3>
            <p className="text-muted-foreground text-sm">{text}</p>
        </CardContent>
    </Card>
);
