import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface FiltersProps {
  selectedCity: string;
  selectedSegment: string;
  onCityChange: (city: string) => void;
  onSegmentChange: (segment: string) => void;
  onClearFilters: () => void;
  cities: string[];
  segments: string[];
}

const Filters = ({
  selectedCity,
  selectedSegment,
  onCityChange,
  onSegmentChange,
  onClearFilters,
  cities,
  segments,
}: FiltersProps) => {
  const hasFilters = selectedCity !== "all" || selectedSegment !== "all";

  return (
    <div className="flex flex-wrap items-center gap-4 mb-8">
      <div className="flex-1 min-w-[200px]">
        <Select value={selectedCity} onValueChange={onCityChange}>
          <SelectTrigger className="bg-secondary border-border">
            <SelectValue placeholder="Todas as Cidades" />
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
      </div>

      <div className="flex-1 min-w-[200px]">
        <Select value={selectedSegment} onValueChange={onSegmentChange}>
          <SelectTrigger className="bg-secondary border-border">
            <SelectValue placeholder="Todos os Segmentos" />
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
      </div>

      {hasFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={onClearFilters}
          className="border-border hover:bg-secondary"
        >
          <X className="h-4 w-4 mr-2" />
          Limpar Filtros
        </Button>
      )}
    </div>
  );
};

export default Filters;
