import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import ThemeToggle from '@/components/ThemeToggle';
import VoiceSearch from '@/components/VoiceSearch';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Navbar = ({ searchQuery, onSearchChange }: NavbarProps) => {
  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col items-center gap-4 sm:gap-0 sm:flex-row sm:items-center sm:justify-between">
          {/* LOGO */}
          <Link to="/" className="flex items-baseline gap-1 group">
            <h1 className="text-3xl font-bold tracking-tighter text-foreground">noxa</h1>
            <span className="text-xs font-semibold text-muted-foreground -translate-y-1">mag</span>
          </Link>

          {/* BARRA DE PESQUISA */}
          <div className="relative flex-1 w-full sm:max-w-md sm:mx-6 group flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                type="search"
                placeholder="Pesquisar empresas..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-11 h-11 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
              />
            </div>
            <VoiceSearch onResult={onSearchChange} />
          </div>

          {/* LINKS */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/sobre">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              >
                Sobre
              </Button>
            </Link>
            <Link to="/cadastro">
              <Button
                variant="outline"
                size="sm"
                className="border-primary/40 text-foreground hover:bg-primary/10"
              >
                Cadastre sua empresa
              </Button>
            </Link>
            <Link to="/contato">
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 glow-primary"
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
