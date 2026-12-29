import { Instagram, MapPin, Landmark, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="relative mt-20 border-t border-border/50 bg-gradient-to-b from-background to-black/50">
      {/* Glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Section */}
          <div className="md:col-span-2 text-center md:text-left">
            <Link to="/" className="inline-flex items-baseline gap-1 mb-6">
              <h2 className="text-4xl font-bold tracking-tighter text-foreground">noxa</h2>
              <span className="text-sm font-semibold text-muted-foreground -translate-y-1">
                mag
              </span>
            </Link>

            <p className="text-muted-foreground max-w-sm mx-auto md:mx-0 mb-8 leading-relaxed">
              Conectando pessoas às melhores empresas. Qualidade, credibilidade e resultados.
            </p>

            <div className="flex gap-4 justify-center md:justify-start">
              <a
                href="https://instagram.com/noxamag/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="p-3 rounded-xl bg-secondary/50 border border-border/50 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/10 transition-all duration-300"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="text-center md:text-left">
            <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">
              Explore
            </h4>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
                >
                  Início
                </Link>
              </li>
              <li>
                <Link
                  to="/sobre"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
                >
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link
                  to="/planos"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
                >
                  Planos e preço
                </Link>
              </li>
              <li>
                <Link
                  to="/contato"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
                >
                  Contato
                </Link>
              </li>
              <li>
                <Link
                  to="/cadastro"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
                >
                  Cadastre sua empresa
                </Link>
              </li>
            </ul>
          </div>

          <div className="text-center md:text-left space-y-8">
            <div>
              <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">
                Institucional
              </h4>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-center justify-center md:justify-start gap-3">
                  <MapPin className="w-4 h-4 shrink-0 text-foreground" aria-hidden="true" />
                  <span>Rua Regina Fabris Trivelatto, 535 C, Jardim Paulista | Campo Mourão - PR</span>
                </li>
                <li className="flex items-center justify-center md:justify-start gap-2">
                  <Building2 className="w-4 h-4 text-foreground/80" />
                  <a
                    href="https://instagram.com/agenciagv360"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors"
                    aria-label="Grupo GV360"
                  >
                    Grupo GV360
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">
                Legal
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link
                    to="/termos"
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    Termos de Serviço
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacidade"
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    Política de Privacidade
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-border/30">
          <div className="flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground text-center">
            <p>
              Desenvolvido com <span className="text-primary">❤️</span> por{' '}
              <a
                href="https://instagram.com/agenciagv360"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground hover:text-primary transition-colors"
              >
                Heitor Ferreira - GV360
              </a>
            </p>
            <p className="text-xs">
              © {new Date().getFullYear()} NoxaMag. Todos os direitos reservados. {''} | Uma empresa do{' '}
              <a
                href="https://instagram.com/agenciagv360"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground hover:text-primary transition-colors"
              >
                Grupo GV360 | CNPJ: 47.926.144/0001-37
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
