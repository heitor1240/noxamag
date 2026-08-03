import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { X, MapPin, Briefcase, Map } from 'lucide-react';
import { STATE_NAMES } from '@/lib/brazilStates';

interface FiltersProps {
  selectedState: string;
  selectedCity: string;
  selectedSegment: string;
  onStateChange: (state: string) => void;
  onCityChange: (city: string) => void;
  onSegmentChange: (segment: string) => void;
  onClearFilters: () => void;
  states: string[];
  cities: string[];
  segments: string[];
}

const Filters = ({
  selectedState,
  selectedCity,
  selectedSegment,
  onStateChange,
  onCityChange,
  onSegmentChange,
  onClearFilters,
  states,
  cities,
  segments,
}: FiltersProps) => {
  const hasFilters =
    selectedState !== 'all' || selectedCity !== 'all' || selectedSegment !== 'all';

  return (
    <div
      className="flex flex-wrap items-center gap-3 mb-8 p-4 bg-secondary/30 rounded-2xl border border-border/50 backdrop-blur-sm"
      role="search"
      aria-label="Filtros de empresas"
    >
      <div className="flex-1 min-w-[170px]">
        <Select value={selectedState} onValueChange={onStateChange}>
          <SelectTrigger
            className="bg-background/50 border-border/50 h-11 rounded-xl focus:ring-2 focus:ring-primary/30"
            aria-label="Filtrar por estado"
          >
            <div className="flex items-center gap-2">
              <Map className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <SelectValue placeholder="Todos os Estados" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl max-h-72">
            <SelectItem value="all">Todos os Estados</SelectItem>
            {states.map((uf) => (
              <SelectItem key={uf} value={uf}>
                {STATE_NAMES[uf] ? `${STATE_NAMES[uf]} (${uf})` : uf}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 min-w-[170px]">
        <Select value={selectedCity} onValueChange={onCityChange}>
          <SelectTrigger
            className="bg-background/50 border-border/50 h-11 rounded-xl focus:ring-2 focus:ring-primary/30"
            aria-label="Filtrar por cidade"
          >
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <SelectValue placeholder="Todas as Cidades" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl max-h-72">
            <SelectItem value="all">Todas as Cidades</SelectItem>
            {cities.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 min-w-[170px]">
        <Select value={selectedSegment} onValueChange={onSegmentChange}>
          <SelectTrigger
            className="bg-background/50 border-border/50 h-11 rounded-xl focus:ring-2 focus:ring-primary/30"
            aria-label="Filtrar por segmento"
          >
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <SelectValue placeholder="Todos os Segmentos" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl max-h-72">
            <SelectItem value="all">Todos os Segmentos</SelectItem>
            {segments.map((segment) => (
              <SelectItem key={segment} value={segment}>
                {segment}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearFilters}
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl"
          aria-label="Limpar todos os filtros"
        >
          <X className="h-4 w-4 mr-2" />
          Limpar
        </Button>
      )}
    </div>
  );
};

export default Filters;
