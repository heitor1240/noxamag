import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X, MapPin, Briefcase } from "lucide-react";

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
  const activeCount = (selectedCity !== "all" ? 1 : 0) + (selectedSegment !== "all" ? 1 : 0);

  return (
    <div className="flex flex-wrap items-center gap-3 mb-8 p-4 bg-secondary/30 rounded-2xl border border-border/50 backdrop-blur-sm transition-all duration-300 hover:bg-secondary/40">
      <div className="flex-1 min-w-[200px]">
        <Select value={selectedCity} onValueChange={onCityChange}>
          <SelectTrigger 
            className={`bg-background/50 border-border/50 h-11 rounded-xl focus:ring-2 focus:ring-primary/30 transition-all duration-200 ${
              selectedCity !== "all" ? "border-primary/50 bg-primary/5" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <MapPin className={`h-4 w-4 transition-colors duration-200 ${selectedCity !== "all" ? "text-primary" : "text-muted-foreground"}`} />
              <SelectValue placeholder="Todas as Cidades" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl max-h-[300px]">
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
          <SelectTrigger 
            className={`bg-background/50 border-border/50 h-11 rounded-xl focus:ring-2 focus:ring-primary/30 transition-all duration-200 ${
              selectedSegment !== "all" ? "border-primary/50 bg-primary/5" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <Briefcase className={`h-4 w-4 transition-colors duration-200 ${selectedSegment !== "all" ? "text-primary" : "text-muted-foreground"}`} />
              <SelectValue placeholder="Todos os Segmentos" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl max-h-[300px]">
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
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all duration-200 animate-fade-in"
        >
          <X className="h-4 w-4 mr-2" />
          Limpar{activeCount > 1 ? ` (${activeCount})` : ""}
        </Button>
      )}
    </div>
  );
};

export default Filters;
