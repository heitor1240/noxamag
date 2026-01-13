import { Instagram, ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative mt-20 border-t border-border/50 bg-gradient-to-b from-background to-black/50">
      {/* Glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      
      <div className="container mx-auto px-4 py-16">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          {/* Brand Section */}
          <div className="md:col-span-2 text-center md:text-left">
            <Link to="/" className="inline-flex items-baseline gap-1 mb-6 group">
              <h2 className="text-4xl font-bold tracking-tighter text-foreground transition-colors group-hover:text-primary">
                noxa
              </h2>
              <span className="text-sm font-semibold text-muted-foreground -translate-y-1 transition-colors group-hover:text-primary/70">
                mag
              </span>
            </Link>
            
            <p className="text-muted-foreground max-w-sm mx-auto md:mx-0 mb-8 leading-relaxed">
              Conectando pessoas às melhores empresas. Qualidade, credibilidade e resultados.
            </p>

            {/* Social Links */}
            <div className="flex gap-4 justify-center md:justify-start">
              <a
                href="https://instagram.com/noxamag/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="p-3 rounded-xl bg-secondary/50 border border-border/50 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/10 hover:scale-110 transition-all duration-300"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Explore */}
          <div className="text-center md:text-left">
            <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">Explore</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-muted-foreground hover:text-primary transition-colors duration-200 inline-flex items-center gap-2 group">
                  Início
                </Link>
              </li>
              <li>
                <Link to="/sobre" className="text-muted-foreground hover:text-primary transition-colors duration-200 inline-flex items-center gap-2 group">
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link to="/contato" className="text-muted-foreground hover:text-primary transition-colors duration-200 inline-flex items-center gap-2 group">
                  Contato
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="text-center md:text-left">
            <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-6">Legal</h4>
            <ul className="space-y-3">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem("terms_of_service_consent");
                    window.location.reload();
                  }}
                  className="text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  Termos de Serviço
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem("privacy_policy_consent");
                    window.location.reload();
                  }}
                  className="text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  Política de Privacidade
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} NoxaMag. Todos os direitos reservados.</p>
            
            {/* Back to top button */}
            <button
              onClick={scrollToTop}
              className="hidden md:flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors duration-200 group"
              aria-label="Voltar ao topo"
            >
              <span>Voltar ao topo</span>
              <ArrowUp className="h-4 w-4 group-hover:-translate-y-1 transition-transform duration-200" />
            </button>
            
            <p>
              Desenvolvido com <span className="text-primary">❤️</span> por{' '}
              <a
                href="https://instagram.com/agenciagv360"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground hover:text-primary transition-colors duration-200"
              >
                Heitor Ferreira - GV360
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;