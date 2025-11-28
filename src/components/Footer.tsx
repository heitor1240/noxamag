const Footer = () => {
  return (
    <footer className="border-t border-muted mt-16">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center gap-2 text-center">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <a
              href="#"
              className="hover:text-foreground transition-colors"
            >
              Termos de Serviço
            </a>
            <span>|</span>
            <span>© 2025 Revista Online. Todos os direitos reservados.</span>
            <span>  Desenvolvido com ❤️ por Heitor Ferreira - GV360</span>
            
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
