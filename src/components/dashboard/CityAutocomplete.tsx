import { useEffect, useId, useState } from 'react';
import { Input } from '@/components/ui/input';
import {
  canonicalIbgeCity,
  filterIbgeCities,
  loadIbgeCities,
  type IbgeCity,
} from '@/lib/ibgeCities';

interface Props {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSelect?: (city: IbgeCity) => void;
}
export function CityAutocomplete({
  id,
  value,
  onChange,
  placeholder = 'Digite e escolha a cidade',
  onSelect,
}: Props) {
  const listId = useId();
  const [cities, setCities] = useState<IbgeCity[]>([]);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadIbgeCities()
      .then((data) => active && setCities(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);
  const suggestions = open ? filterIbgeCities(cities, value) : [];
  return (
    <div className="relative">
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={suggestions.length > 0}
        aria-controls={listId}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 120);
          const canonical = canonicalIbgeCity(cities, value);
          if (canonical && canonical !== value) onChange(canonical);
        }}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
      />
      {suggestions.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-56 w-full overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
        >
          {suggestions.map((city) => (
            <li key={city.id}>
              <button
                type="button"
                role="option"
                aria-selected={value === city.name}
                className="w-full rounded px-3 py-2 text-left text-sm hover:bg-accent"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(city.name);
                  onSelect?.(city);
                  setOpen(false);
                }}
              >
                {city.name}
                {city.uf ? <span className="text-muted-foreground"> — {city.uf}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-1 text-xs text-muted-foreground">
        {failed
          ? 'Não foi possível carregar as cidades do IBGE; confira a grafia.'
          : 'Escolha da lista do IBGE para manter a grafia oficial.'}
      </p>
    </div>
  );
}
