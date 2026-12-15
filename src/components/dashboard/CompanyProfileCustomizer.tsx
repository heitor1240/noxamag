import { useEffect, useState } from 'react';
import { Monitor, RotateCcw, Smartphone, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  COMPANY_PROFILE_THEMES,
  COMPANY_PROFILE_THEME_IDS,
  DEFAULT_COMPANY_PROFILE_SETTINGS,
  PROFILE_SECTION_IDS,
  PROFILE_SECTION_LABELS,
  getCompanyProfileStyle,
  isCompanyProfileTheme,
  normalizeCompanyProfileSettings,
  type CompanyProfileSettings,
  type ProfileSectionId,
} from '@/lib/companyProfileSettings';
import type { Tables } from '@/integrations/supabase/types';

interface CompanyProfileCustomizerProps {
  company: Tables<'companies'>;
  isSaving: boolean;
  onSave: (settings: CompanyProfileSettings) => void;
}

export function CompanyProfileCustomizer({
  company,
  isSaving,
  onSave,
}: CompanyProfileCustomizerProps) {
  const [settings, setSettings] = useState(() =>
    normalizeCompanyProfileSettings(company.profile_settings),
  );
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    setSettings(normalizeCompanyProfileSettings(company.profile_settings));
  }, [company.profile_settings]);

  const moveSection = (section: ProfileSectionId, direction: -1 | 1) => {
    setSettings((current) => {
      const currentIndex = current.sectionOrder.indexOf(section);
      const nextIndex = currentIndex + direction;
      if (nextIndex < 0 || nextIndex >= current.sectionOrder.length) return current;

      const sectionOrder = [...current.sectionOrder];
      [sectionOrder[currentIndex], sectionOrder[nextIndex]] = [
        sectionOrder[nextIndex],
        sectionOrder[currentIndex],
      ];

      return { ...current, sectionOrder };
    });
  };

  const toggleSection = (section: ProfileSectionId, visible: boolean) => {
    setSettings((current) => ({
      ...current,
      hiddenSections: visible
        ? current.hiddenSections.filter((hidden) => hidden !== section)
        : [...current.hiddenSections, section],
    }));
  };

  const visibleSections = settings.sectionOrder.filter(
    (section) => !settings.hiddenSections.includes(section),
  );
  const themePreset = COMPANY_PROFILE_THEMES[settings.theme];
  const previewStyle = getCompanyProfileStyle(settings);

  return (
    <section className="space-y-6 rounded-2xl border border-border p-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Personalizar perfil público</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ajuste o visual e a ordem das informações. O botão de contato permanece visível para seus
          clientes.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="profile-theme">Tema do perfil</Label>
            <Select
              value={settings.theme}
              onValueChange={(value) => {
                if (isCompanyProfileTheme(value)) {
                  setSettings((current) => ({ ...current, theme: value }));
                }
              }}
            >
              <SelectTrigger id="profile-theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COMPANY_PROFILE_THEME_IDS.map((theme) => (
                  <SelectItem key={theme} value={theme}>
                    {COMPANY_PROFILE_THEMES[theme].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-primary-color">Cor principal</Label>
              <div className="flex items-center gap-3">
                <input
                  id="profile-primary-color"
                  type="color"
                  value={settings.primaryColor || themePreset.primaryColor}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...current,
                      primaryColor: event.target.value,
                    }))
                  }
                  className="h-10 w-14 cursor-pointer rounded-md border border-border bg-background p-1"
                />
                <span className="text-sm text-muted-foreground">
                  {settings.primaryColor || themePreset.primaryColor}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-accent-color">Cor de destaque</Label>
              <div className="flex items-center gap-3">
                <input
                  id="profile-accent-color"
                  type="color"
                  value={settings.accentColor || themePreset.accentColor}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...current,
                      accentColor: event.target.value,
                    }))
                  }
                  className="h-10 w-14 cursor-pointer rounded-md border border-border bg-background p-1"
                />
                <span className="text-sm text-muted-foreground">
                  {settings.accentColor || themePreset.accentColor}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Seções do perfil</h3>
            <div className="space-y-2">
              {settings.sectionOrder.map((section, index) => {
                const isVisible = !settings.hiddenSections.includes(section);
                const isRequired = section === 'contact';

                return (
                  <div
                    key={section}
                    className="flex items-center gap-3 rounded-lg border border-border p-3"
                  >
                    <div className="flex flex-col">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label={`Mover ${PROFILE_SECTION_LABELS[section]} para cima`}
                        disabled={index === 0}
                        onClick={() => moveSection(section, -1)}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label={`Mover ${PROFILE_SECTION_LABELS[section]} para baixo`}
                        disabled={index === settings.sectionOrder.length - 1}
                        onClick={() => moveSection(section, 1)}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </div>
                    <span className="flex-1 text-sm font-medium">
                      {PROFILE_SECTION_LABELS[section]}
                    </span>
                    <Switch
                      checked={isVisible}
                      disabled={isRequired}
                      onCheckedChange={(visible) => toggleSection(section, visible)}
                      aria-label={`Mostrar ${PROFILE_SECTION_LABELS[section]}`}
                    />
                    {isRequired && (
                      <Badge variant="secondary" className="hidden sm:inline-flex">
                        Essencial
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              disabled={isSaving}
              onClick={() => setSettings({ ...DEFAULT_COMPANY_PROFILE_SETTINGS })}
            >
              <RotateCcw className="h-4 w-4" />
              Restaurar padrão
            </Button>
            <Button type="button" disabled={isSaving} onClick={() => onSave(settings)}>
              {isSaving ? 'Salvando...' : 'Salvar personalização'}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">Prévia ao vivo</h3>
            <div className="flex gap-1">
              <Button
                type="button"
                variant={previewMode === 'desktop' ? 'secondary' : 'ghost'}
                size="icon"
                aria-label="Prévia para computador"
                aria-pressed={previewMode === 'desktop'}
                onClick={() => setPreviewMode('desktop')}
              >
                <Monitor className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant={previewMode === 'mobile' ? 'secondary' : 'ghost'}
                size="icon"
                aria-label="Prévia para celular"
                aria-pressed={previewMode === 'mobile'}
                onClick={() => setPreviewMode('mobile')}
              >
                <Smartphone className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-muted p-3">
            <div
              className={`mx-auto overflow-hidden rounded-lg border border-border bg-background text-foreground shadow-sm transition-all ${
                previewMode === 'mobile' ? 'max-w-[320px]' : 'w-full'
              }`}
              style={previewStyle}
            >
              <div className="bg-card p-4">
                <Badge className="mb-2">{company.segment}</Badge>
                <h4 className="text-lg font-bold">{company.title}</h4>
                <p className="text-sm text-muted-foreground">{company.subtitle || company.city}</p>
                <span className="mt-2 inline-flex rounded-full bg-accent px-2 py-1 text-xs text-accent-foreground">
                  Destaque do perfil
                </span>
                <button
                  type="button"
                  className="mt-4 w-full rounded-md px-3 py-2 text-sm font-semibold"
                  style={{
                    backgroundColor: 'hsl(var(--primary))',
                    color: 'hsl(var(--primary-foreground))',
                  }}
                >
                  Entrar em contato
                </button>
              </div>
              <div className="space-y-2 p-4">
                {visibleSections.map((section) => (
                  <div
                    key={section}
                    className="rounded-md border border-border bg-card px-3 py-2 text-sm"
                  >
                    {PROFILE_SECTION_LABELS[section]}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            A prévia mostra a aparência e a ordem; o conteúdo completo aparece no perfil publicado.
          </p>
        </div>
      </div>
    </section>
  );
}
