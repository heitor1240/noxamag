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
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col items-center gap-4 sm:gap-0 sm:flex-row sm:items-center sm:justify-between">

          {/* LOGO */}
          <div className="flex items-baseline gap-1">
            <Link to="/" className="flex items-baseline gap-1">
              <h1 className="text-3xl font-bold tracking-tighter text-foreground">
                noxa
              </h1>
              <span className="text-xs font-medium text-muted-foreground -translate-y-1">
                mag
              </span>
            </Link>
          </div>

          {/* BARRA DE PESQUISA */}
          <div className="relative flex-1 w-full sm:max-w-md sm:mx-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Pesquisar empresas..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {/* LINKS */}
          <div className="flex items-center gap-2">
            <Link to="/sobre">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                Sobre
              </Button>
            </Link>
            <Link to="/contato">
              <Button
                variant="outline"
                size="sm"
                className="border-primary text-foreground hover:bg-primary hover:text-primary-foreground"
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