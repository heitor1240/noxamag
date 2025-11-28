import { Instagram, Twitter, Youtube } from "lucide-react"; // ou lucide-react, se preferir

const Footer = () => {
  return (
    <footer className="border-t border-muted mt-16 bg-background">
      <div className="container mx-auto px-4 py-12">
        {/* Parte superior - conteúdo organizado */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12 text-sm">
          {/* Sobre */}
          <div className="text-center md:text-left">
            <h3 className="text-lg font-semibold text-foreground mb-3">
              Revista Online
            </h3>
            <p className="text-muted-foreground">
              Notícias, cultura e entretenimento com qualidade e credibilidade.
            </p>

            {/* Redes sociais */}
            <div className="flex gap-6 mt-6 justify-center md:justify-start">
              <a
                href="#"
                aria-label="Instagram"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                aria-label="Twitter"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="#"
                aria-label="YouTube"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Links rápidos */}
          <div className="text-center">
            <h4 className="font-medium text-foreground mb-4">Explore</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Início</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Notícias</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Cultura</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Entretenimento</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Contato</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="text-center md:text-right">
            <h4 className="font-medium text-foreground mb-4">Legal</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Termos de Serviço</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Política de Privacidade</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Política de Cookies</a></li>
            </ul>
          </div>
        </div>

        {/* Parte inferior - exatamente como o exemplo que você passou */}
        <div className="border-t border-muted/20 mt-12 pt-8 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Revista Online. Todos os direitos reservados.</p>
          <br />
          <p>
            Desenvolvido com ❤️ {' '}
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