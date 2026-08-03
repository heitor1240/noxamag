import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, MapPin, Briefcase, Map, Check, ChevronsUpDown, Search } from 'lucide-react';
import { STATE_NAMES } from '@/lib/brazilStates';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';

interface Option {
  value: string;
  label: string;
}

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

const SearchableSelect = ({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  icon,
  searchPlaceholder,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder: string;
  ariaLabel: string;
  icon: React.ReactNode;
  searchPlaceholder: string;
}) => {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  // Keep the "all" option first, then sort alphabetically by label.
  const sortedOptions = [...options].sort((a, b) => {
    if (a.value === 'all') return -1;
    if (b.value === 'all') return 1;
    return a.label.localeCompare(b.label, 'pt-BR');
  });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label={ariaLabel}
          className="w-full justify-between h-11 rounded-xl bg-background/50 border-border/50 hover:bg-background/80 focus:ring-2 focus:ring-primary/30 font-normal"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            {icon}
            <span className="truncate">{selected?.label || placeholder}</span>
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] min-w-[var(--radix-popover-trigger-width)] p-0"
        align="start"
        sideOffset={4}
      >
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>
            <CommandGroup>
              {sortedOptions.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={(currentValue) => {
                    const selectedOption = sortedOptions.find(
                      (o) => o.label === currentValue,
                    );
                    onChange(selectedOption?.value ?? currentValue);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === option.value ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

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

  const stateOptions: Option[] = [
    { value: 'all', label: 'Todos os Estados' },
    ...states.map((uf) => ({
      value: uf,
      label: STATE_NAMES[uf] ? `${STATE_NAMES[uf]} (${uf})` : uf,
    })),
  ];

  const cityOptions: Option[] = [
    { value: 'all', label: 'Todas as Cidades' },
    ...cities.map((city) => ({ value: city, label: city })),
  ];

  const segmentOptions: Option[] = [
    { value: 'all', label: 'Todos os Segmentos' },
    ...segments.map((segment) => ({ value: segment, label: segment })),
  ];

  return (
    <div
      className="flex flex-wrap items-center gap-3 mb-8 p-4 bg-secondary/30 rounded-2xl border border-border/50 backdrop-blur-sm"
      role="search"
      aria-label="Filtros de empresas"
    >
      <div className="flex-1 min-w-[170px]">
        <SearchableSelect
          value={selectedState}
          onChange={onStateChange}
          options={stateOptions}
          placeholder="Todos os Estados"
          ariaLabel="Filtrar por estado"
          icon={<Map className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
          searchPlaceholder="Buscar estado..."
        />
      </div>

      <div className="flex-1 min-w-[170px]">
        <SearchableSelect
          value={selectedCity}
          onChange={onCityChange}
          options={cityOptions}
          placeholder="Todas as Cidades"
          ariaLabel="Filtrar por cidade"
          icon={<MapPin className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
          searchPlaceholder="Buscar cidade..."
        />
      </div>

      <div className="flex-1 min-w-[170px]">
        <SearchableSelect
          value={selectedSegment}
          onChange={onSegmentChange}
          options={segmentOptions}
          placeholder="Todos os Segmentos"
          ariaLabel="Filtrar por segmento"
          icon={<Briefcase className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
          searchPlaceholder="Buscar segmento..."
        />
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
