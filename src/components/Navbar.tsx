import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCity: string;
  selectedSegment: string;
  onCityChange: (city: string) => void;
  onSegmentChange: (segment: string) => void;
  onClearFilters: () => void;
  cities: string[];
  segments: string[];
}

const Navbar = ({
  searchQuery,
  onSearchChange,
  selectedCity,
  selectedSegment,
  onCityChange,
  onSegmentChange,
  onClearFilters,
  cities,
  segments,
}: NavbarProps) => {
  const hasFilters = selectedCity !== "all" || selectedSegment !== "all" || searchQuery !== "";

  return (
    <nav className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col gap-4">
          {/* Primeira linha: Busca e Contato */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-2xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Pesquisar empresas..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <Button
              variant="outline"
              className="border-primary text-foreground hover:bg-primary hover:text-primary-foreground whitespace-nowrap"
            >
              Contato
            </Button>
          </div>

          {/* Segunda linha: Filtros */}
          <div className="flex flex-wrap items-center gap-3">
            <Select value={selectedCity} onValueChange={onCityChange}>
              <SelectTrigger className="w-[180px] bg-secondary border-border text-sm">
                <SelectValue placeholder="Cidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as Cidades</SelectItem>
                {cities.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSegment} onValueChange={onSegmentChange}>
              <SelectTrigger className="w-[180px] bg-secondary border-border text-sm">
                <SelectValue placeholder="Segmento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Segmentos</SelectItem>
                {segments.map((segment) => (
                  <SelectItem key={segment} value={segment}>
                    {segment}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilters}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4 mr-1" />
                Limpar
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
