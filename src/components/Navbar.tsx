import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useCallback, useState, useEffect } from "react";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Navbar = ({ searchQuery, onSearchChange }: NavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleClearSearch = useCallback(() => {
    onSearchChange("");
  }, [onSearchChange]);

  return (
    <nav 
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-background/95 backdrop-blur-xl border-b border-border/50 shadow-lg shadow-black/5' 
          : 'bg-background/80 backdrop-blur-xl border-b border-transparent'
      }`}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col items-center gap-4 sm:gap-0 sm:flex-row sm:items-center sm:justify-between">

          {/* LOGO */}
          <Link to="/" className="flex items-baseline gap-1 group">
            <h1 className="text-3xl font-bold tracking-tighter text-foreground transition-colors group-hover:text-primary">
              noxa
            </h1>
            <span className="text-xs font-semibold text-muted-foreground -translate-y-1 transition-colors group-hover:text-primary/70">
              mag
            </span>
          </Link>

          {/* BARRA DE PESQUISA */}
          <div className="relative flex-1 w-full sm:max-w-md sm:mx-6 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
            <Input
              type="search"
              placeholder="Pesquisar empresas..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-11 pr-10 h-11 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary/50 focus:bg-secondary/70 transition-all duration-200"
            />
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted transition-colors"
                aria-label="Limpar pesquisa"
              >
                <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          {/* LINKS */}
          <div className="flex items-center gap-3">
            <Link to="/sobre">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all duration-200">
                Sobre
              </Button>
            </Link>
            <Link to="/contato">
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 glow-primary transition-all duration-200 hover:scale-105 active:scale-95"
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