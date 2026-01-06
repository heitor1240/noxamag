import { Instagram, Facebook, Youtube } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-muted mt-16 bg-background">
      <div className="container mx-auto px-4 py-12">
        {/* Parte superior */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12 text-sm">

          {/* Sobre + Logo + Redes */}
          <div className="text-center md:text-left">
            {/* Logo centralizada no mobile, à esquerda no desktop */}
            <div className="flex justify-center md:justify-start items-baseline gap-1 mb-5">
              <a href="/" className="flex items-baseline gap-1">
                <h1 className="text-3xl font-bold tracking-tighter text-foreground">
                  noxa
                </h1>
                <span className="text-xs font-medium text-muted-foreground -translate-y-1">
                  mag
                </span>
              </a>
            </div>



            <p className="text-muted-foreground max-w-xs mx-auto md:mx-0 mb-8">
              Notícias, cultura e entretenimento com qualidade e credibilidade.
            </p>

            {/* Redes sociais - centralizadas no mobile */}
            <div className="flex gap-6 justify-center md:justify-start">
              <a
                href="https://instagram.com/noxamag/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              {/*<a
                href="#"
                aria-label="Twitter"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                aria-label="YouTube"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Youtube className="w-5 h-5" />
              </a>*/}
            </div>
          </div>

          {/* Explore */}
          <div className="text-center md:text-center">
            <h4 className="font-medium text-foreground mb-4">Explore</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="/" className="hover:text-foreground transition-colors">Início</a></li>
              <li><a href="/Sobre" className="hover:text-foreground transition-colors">Sobre Nós</a></li>
              <li><a href="/contato" className="hover:text-foreground transition-colors">Contato</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="text-center md:text-right">
            <h4 className="font-medium text-foreground mb-4">Legal</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
  <button
    type="button"
    onClick={() => {
      localStorage.removeItem("terms_of_service_consent");
      window.location.reload();
    }}
    className="hover:text-foreground transition-colors"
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
                  className="hover:text-foreground transition-colors"
                >
                  Política de Privacidade
                </button>
              </li>

              {/*<li><a href="#" className="hover:text-foreground transition-colors">Política de Cookies</a></li>*/}
            </ul>
          </div>
        </div>

        {/* Linha inferior */}
        <div className="border-t border-muted/20 pt-8 text-center text-sm text-muted-foreground space-y-2">
          <p>© {new Date().getFullYear()} NoxaMag. Todos os direitos reservados.</p>
          <p>
            Desenvolvido com ❤️ por{' '}
            <a
              href="https://instagram.com/agenciagv360"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground hover:underline"
            >
              Heitor Ferreira - GV360
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;