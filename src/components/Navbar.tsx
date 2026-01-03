import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";


interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Navbar = ({ searchQuery, onSearchChange }: NavbarProps) => {
  return (
    <nav className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col items-center gap-5 sm:gap-0 sm:flex-row sm:items-center sm:justify-between">

          {/* LOGO — vai para cima só no mobile */}
          <div className="flex items-baseline gap-1 order-1 sm:order-none">
            <Link to="/">
              <h1 className="text-3xl font-bold tracking-tighter text-foreground">
                noxa
              </h1>
            </Link>
            <span className="text-xs font-medium text-muted-foreground -translate-y-1">
              mag
            </span>
          </div>

          {/* BARRA DE PESQUISA + BOTÃO CONTATO — sempre lado a lado */}
          <div className="flex items-center gap-4 w-full sm:w-auto order-3 sm:order-none sm:flex-1 sm:max-w-xl sm:mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Pesquisar empresas..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <Link to="/contato">
              <Button
                variant="outline"
                className="border-primary text-foreground hover:bg-primary hover:text-primary-foreground whitespace-nowrap"
              >
                Contato
              </Button>
            </Link>
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;