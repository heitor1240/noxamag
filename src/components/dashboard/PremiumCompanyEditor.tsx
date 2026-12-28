import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { Tables } from '@/integrations/supabase/types';
import type { BusinessHours, DayHours, SocialMedia } from '@/hooks/useCompanies';
import type { MyCompanyUpdate } from '@/hooks/useMyCompany';

interface PremiumCompanyEditorProps {
  company: Tables<'companies'>;
  isSaving: boolean;
  onSave: (updates: MyCompanyUpdate) => Promise<void>;
}

const DAYS = [
  ['monday', 'Segunda-feira'],
  ['tuesday', 'Terça-feira'],
  ['wednesday', 'Quarta-feira'],
  ['thursday', 'Quinta-feira'],
  ['friday', 'Sexta-feira'],
  ['saturday', 'Sábado'],
  ['sunday', 'Domingo'],
] as const;

const SOCIAL_NETWORKS = [
  ['facebook', 'Facebook'],
  ['instagram', 'Instagram'],
  ['linkedin', 'LinkedIn'],
  ['youtube', 'YouTube'],
  ['tiktok', 'TikTok'],
  ['pinterest', 'Pinterest'],
] as const;

function readSocialMedia(value: Tables<'companies'>['social_media']): SocialMedia {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

  const socialMedia: SocialMedia = {};
  for (const [key] of SOCIAL_NETWORKS) {
    const url = value[key];
    if (typeof url === 'string') socialMedia[key] = url;
  }
  return socialMedia;
}

function readBusinessHours(value: Tables<'companies'>['business_hours']): BusinessHours {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

  const businessHours: BusinessHours = {};
  for (const [day] of DAYS) {
    const hours = value[day];
    if (hours === null) {
      businessHours[day] = null;
    } else if (hours && typeof hours === 'object' && !Array.isArray(hours)) {
      const { open, close, is24h } = hours;
      if (typeof open === 'string' && typeof close === 'string') {
        const parsedHours: DayHours = { open, close };
        if (typeof is24h === 'boolean') parsedHours.is24h = is24h;
        businessHours[day] = parsedHours;
      }
    }
  }
  return businessHours;
}

interface StringListEditorProps {
  label: string;
  placeholder: string;
  values: string[];
  onChange: (values: string[]) => void;
}

function StringListEditor({ label, placeholder, values, onChange }: StringListEditorProps) {
  const [input, setInput] = useState('');

  const addValue = () => {
    const value = input.trim();
    if (value && !values.includes(value)) onChange([...values, value]);
    setInput('');
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              addValue();
            }
          }}
          placeholder={placeholder}
          maxLength={100}
        />
        <Button
          type="button"
          variant="outline"
          onClick={addValue}
          aria-label={`Adicionar ${label}`}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {values.map((value) => (
            <Badge key={value} variant="secondary" className="gap-1">
              {value}
              <button
                type="button"
                onClick={() => onChange(values.filter((item) => item !== value))}
                aria-label={`Remover ${value}`}
                className="inline-flex items-center justify-center hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

export function PremiumCompanyEditor({ company, isSaving, onSave }: PremiumCompanyEditorProps) {
  const [subtitle, setSubtitle] = useState('');
  const [cities, setCities] = useState<string[]>([]);
  const [subcategory, setSubcategory] = useState('');
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [businessHours, setBusinessHours] = useState<BusinessHours>({});
  const [socialMedia, setSocialMedia] = useState<SocialMedia>({});
  const [keywords, setKeywords] = useState<string[]>([]);
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  useEffect(() => {
    setSubtitle(company.subtitle || '');
    setCities(company.cities || []);
    setSubcategory(company.subcategory || '');
    setSubcategories(company.subcategories || []);
    setBusinessHours(readBusinessHours(company.business_hours));
    setSocialMedia(readSocialMedia(company.social_media));
    setKeywords(company.keywords || []);
    setLatitude(company.latitude?.toString() || '');
    setLongitude(company.longitude?.toString() || '');
  }, [company]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsedLatitude = latitude.trim() ? Number(latitude) : null;
    const parsedLongitude = longitude.trim() ? Number(longitude) : null;

    if (
      (parsedLatitude !== null &&
        (!Number.isFinite(parsedLatitude) || parsedLatitude < -90 || parsedLatitude > 90)) ||
      (parsedLongitude !== null &&
        (!Number.isFinite(parsedLongitude) || parsedLongitude < -180 || parsedLongitude > 180))
    ) {
      toast.error('Informe coordenadas válidas para o mapa.');
      return;
    }

    await onSave({
      subtitle,
      cities,
      subcategory: subcategory.trim() || null,
      subcategories,
      business_hours: businessHours,
      social_media: socialMedia,
      keywords,
      latitude: parsedLatitude,
      longitude: parsedLongitude,
    });
  };

  const updateBusinessHour = (
    day: string,
    update: (current: NonNullable<BusinessHours[string]>) => NonNullable<BusinessHours[string]>,
  ) => {
    setBusinessHours((current) => {
      const currentDay = current[day] || { open: '08:00', close: '18:00' };
      return { ...current, [day]: update(currentDay) };
    });
  };

  return (
    <section className="rounded-2xl border border-border p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Perfil completo Premium</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Complete as informações que aparecem no perfil público da sua empresa.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="premium-subtitle">Subtítulo</Label>
          <Input
            id="premium-subtitle"
            value={subtitle}
            onChange={(event) => setSubtitle(event.target.value)}
            maxLength={200}
          />
        </div>

        <StringListEditor
          label="Cidades de atendimento"
          placeholder="Adicionar cidade"
          values={cities}
          onChange={setCities}
        />

        <div className="space-y-2">
          <Label htmlFor="premium-subcategory">Categoria principal</Label>
          <Input
            id="premium-subcategory"
            value={subcategory}
            onChange={(event) => setSubcategory(event.target.value)}
            maxLength={100}
          />
        </div>

        <StringListEditor
          label="Serviços e subcategorias"
          placeholder="Ex.: Instalação, manutenção"
          values={subcategories}
          onChange={setSubcategories}
        />

        <div className="space-y-4">
          <Label>Horário de funcionamento</Label>
          {DAYS.map(([day, name]) => {
            const hours = businessHours[day];
            const enabled = hours !== null && hours !== undefined;
            const is24h = hours?.is24h ?? false;

            return (
              <div key={day} className="space-y-3 rounded-lg border p-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) => {
                        setBusinessHours((current) => ({
                          ...current,
                          [day]: checked ? { open: '08:00', close: '18:00' } : null,
                        }));
                      }}
                    />
                    <span className="text-sm font-medium">{name}</span>
                  </div>
                  {enabled && (
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={is24h}
                        onCheckedChange={(checked) =>
                          updateBusinessHour(day, (current) => ({ ...current, is24h: checked }))
                        }
                      />
                      <span className="text-sm text-muted-foreground">24 horas</span>
                    </div>
                  )}
                </div>
                {enabled && !is24h && (
                  <div className="flex items-center gap-2 pl-10">
                    <Input
                      aria-label={`${name}: abertura`}
                      type="time"
                      value={hours.open}
                      onChange={(event) =>
                        updateBusinessHour(day, (current) => ({
                          ...current,
                          open: event.target.value,
                        }))
                      }
                      className="w-32"
                    />
                    <span className="text-muted-foreground">às</span>
                    <Input
                      aria-label={`${name}: fechamento`}
                      type="time"
                      value={hours.close}
                      onChange={(event) =>
                        updateBusinessHour(day, (current) => ({
                          ...current,
                          close: event.target.value,
                        }))
                      }
                      className="w-32"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-4">
          <Label>Redes sociais</Label>
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL_NETWORKS.map(([key, label]) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={`premium-${key}`}>{label}</Label>
                <Input
                  id={`premium-${key}`}
                  type="url"
                  value={socialMedia[key] || ''}
                  onChange={(event) =>
                    setSocialMedia((current) => ({
                      ...current,
                      [key]: event.target.value,
                    }))
                  }
                  placeholder={`https://${key}.com/suaempresa`}
                  maxLength={2048}
                />
              </div>
            ))}
          </div>
        </div>

        <StringListEditor
          label="Palavras-chave para busca"
          placeholder="Adicionar palavra-chave"
          values={keywords}
          onChange={setKeywords}
        />

        <div className="space-y-3">
          <Label>Localização no mapa</Label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="premium-latitude">Latitude</Label>
              <Input
                id="premium-latitude"
                type="number"
                min="-90"
                max="90"
                step="any"
                value={latitude}
                onChange={(event) => setLatitude(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="premium-longitude">Longitude</Label>
              <Input
                id="premium-longitude"
                type="number"
                min="-180"
                max="180"
                step="any"
                value={longitude}
                onChange={(event) => setLongitude(event.target.value)}
              />
            </div>
          </div>
        </div>

        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Salvando perfil...' : 'Salvar perfil completo'}
        </Button>
      </form>
    </section>
  );
}
