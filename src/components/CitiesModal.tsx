import { MapPin } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface CitiesModalProps {
  primaryCity: string;
  secondaryCities?: string[];
}

export function CitiesModal({ primaryCity, secondaryCities = [] }: CitiesModalProps) {
  // Filter out empty strings and duplicates
  const additionalCities = secondaryCities.filter((c) => c && c.trim() !== '' && c !== primaryCity);

  if (additionalCities.length === 0) {
    return (
      <div className="flex items-center gap-2 text-white/70">
        <MapPin className="h-4 w-4" />
        <span className="text-sm font-medium">{primaryCity}</span>
      </div>
    );
  }

  const allCities = [primaryCity, ...additionalCities];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          className="flex items-center gap-2 text-white/70 hover:text-white transition-colors group"
          onClick={(e) => e.stopPropagation()}
        >
          <MapPin className="h-4 w-4" />
          <span className="text-sm font-medium">{primaryCity}</span>
          <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded-full group-hover:bg-white/30 transition-colors">
            +{additionalCities.length}
          </span>
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Cidades Atendidas
          </DialogTitle>
          <DialogDescription>
            Veja todas as cidades onde esta empresa atua.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 py-4">
          {allCities.map((cityName, index) => (
            <div
              key={cityName}
              className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <MapPin className="h-4 w-4 text-primary" />
              </div>
              <span className="font-medium">{cityName}</span>
              {index === 0 && (
                <span className="ml-auto text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                  Principal
                </span>
              )}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
