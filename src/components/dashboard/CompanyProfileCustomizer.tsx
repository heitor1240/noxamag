import { useEffect, useState } from 'react';
import {
  Monitor,
  RotateCcw,
  Smartphone,
  ChevronDown,
  ChevronUp,
  GripVertical,
  ImagePlus,
  Loader2,
  X,
} from 'lucide-react';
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
import { CompanyProfilePreview } from '@/components/dashboard/CompanyProfilePreview';
import { uploadCompanyImage } from '@/hooks/useCompanies';
import {
  COMPANY_PROFILE_THEMES,
  COMPANY_PROFILE_THEME_IDS,
  DEFAULT_COMPANY_PROFILE_SETTINGS,
  PROFILE_COVER_FOCUS_IDS,
  PROFILE_COVER_FOCUS_LABELS,
  PROFILE_PALETTES,
  PROFILE_PRESENTATION_PRESETS,
  PROFILE_SECTION_LABELS,
  getCompanyProfileStyle,
  isColorReadableOnTheme,
  isCompanyProfileTheme,
  normalizeCompanyProfileSettings,
  type CompanyProfileSettings,
  type ProfileCoverFocus,
  type ProfileSectionId,
} from '@/lib/companyProfileSettings';
import type { Tables } from '@/integrations/supabase/types';
import { toast } from 'sonner';

export interface CompanyProfileCustomizationSave {
  profile_settings: CompanyProfileSettings;
  cover_url: string | null;
  logo_url: string | null;
}

interface CompanyProfileCustomizerProps {
  company: Tables<'companies'>;
  userId?: string;
  isSaving: boolean;
  onSave: (customization: CompanyProfileCustomizationSave) => void;
}

export function CompanyProfileCustomizer({
  company,
  userId,
  isSaving,
  onSave,
}: CompanyProfileCustomizerProps) {
  const [settings, setSettings] = useState(() =>
    normalizeCompanyProfileSettings(company.profile_settings),
  );
  const [coverUrl, setCoverUrl] = useState<string | null>(company.cover_url ?? null);
  const [logoUrl, setLogoUrl] = useState<string | null>(company.logo_url ?? null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [uploading, setUploading] = useState<'cover' | 'logo' | null>(null);
  const [draggedSection, setDraggedSection] = useState<ProfileSectionId | null>(null);

  useEffect(() => {
    setSettings(normalizeCompanyProfileSettings(company.profile_settings));
    setCoverUrl(company.cover_url ?? null);
    setLogoUrl(company.logo_url ?? null);
  }, [company.profile_settings, company.cover_url, company.logo_url]);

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

  const dropSection = (target: ProfileSectionId) => {
    if (!draggedSection || draggedSection === target) return;
    setSettings((current) => {
      const sectionOrder = current.sectionOrder.filter((section) => section !== draggedSection);
      sectionOrder.splice(sectionOrder.indexOf(target), 0, draggedSection);
      return { ...current, sectionOrder };
    });
    setDraggedSection(null);
  };

  const toggleSection = (section: ProfileSectionId, visible: boolean) => {
    setSettings((current) => ({
      ...current,
      hiddenSections: visible
        ? current.hiddenSections.filter((hidden) => hidden !== section)
        : [...current.hiddenSections, section],
    }));
  };

  const themePreset = COMPANY_PROFILE_THEMES[settings.theme];
  const primaryColor = settings.primaryColor || themePreset.primaryColor;
  const primaryReadable = isColorReadableOnTheme(primaryColor, settings.theme);

  const applyPresentationPreset = (preset: (typeof PROFILE_PRESENTATION_PRESETS)[string]) => {
    setSettings((current) => ({
      ...current,
      heroLayout: preset.heroLayout,
      theme: preset.theme,
      paletteId: preset.paletteId,
      primaryColor: preset.primaryColor,
      accentColor: preset.accentColor,
    }));
  };

  const applyPalette = (paletteId: string) => {
    const palette = PROFILE_PALETTES[paletteId];
    if (!palette) return;
    setSettings((current) => ({
      ...current,
      paletteId,
      primaryColor: palette.primaryColor,
      accentColor: palette.accentColor,
    }));
  };

  const changeTheme = (value: string) => {
    if (!isCompanyProfileTheme(value)) return;
    setSettings((current) => {
      // Trocar o tema reaplica a paleta escolhida (ou as cores do tema),
      // para não sobrar mistura de cores do estilo anterior.
      const palette = current.paletteId ? PROFILE_PALETTES[current.paletteId] : null;
      const theme = COMPANY_PROFILE_THEMES[value];
      return {
        ...current,
        theme: value,
        primaryColor: palette ? palette.primaryColor : theme.primaryColor,
        accentColor: palette ? palette.accentColor : theme.accentColor,
      };
    });
  };

  const handleImageUpload = async (kind: 'cover' | 'logo', file: File | undefined) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Use uma imagem JPG, PNG ou WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('A imagem pode ter no máximo 5 MB.');
      return;
    }
    setUploading(kind);
    try {
      const url = await uploadCompanyImage(file, userId);
      if (kind === 'cover') setCoverUrl(url);
      else setLogoUrl(url);
    } catch {
      toast.error('Erro ao enviar a imagem. Tente novamente.');
    } finally {
      setUploading(null);
    }
  };

  const imageField = (
    kind: 'cover' | 'logo',
    label: string,
    hint: string,
    url: string | null,
    clear: () => void,
  ) => (
    <div className="space-y-2">
      <Label htmlFor={`profile-${kind}-upload`}>{label}</Label>
      <div className="flex items-center gap-3">
        {url ? (
          <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-border">
            <img src={url} alt={label} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={clear}
              aria-label={`Remover ${label.toLowerCase()}`}
              className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50 text-center text-[11px] text-muted-foreground">
            Usando a imagem atual
          </div>
        )}
        <div>
          <Label
            htmlFor={`profile-${kind}-upload`}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80"
          >
            {uploading === kind ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            {url ? 'Trocar' : 'Enviar'}
          </Label>
          <input
            id={`profile-${kind}-upload`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={uploading !== null}
            onChange={(event) => void handleImageUpload(kind, event.target.files?.[0])}
          />
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
      </div>
    </div>
  );

  return (
    <section className="space-y-6 rounded-2xl border border-border p-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Personalizar perfil público</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ajuste o visual e a ordem das informações vendo o perfil de verdade na prévia. O botão
          de contato permanece visível para seus clientes.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold">Estilos prontos</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Um clique aplica capa, tema e cores combinando com o segmento.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(PROFILE_PRESENTATION_PRESETS).map(([id, preset]) => {
                const isActive =
                  settings.heroLayout === preset.heroLayout &&
                  settings.theme === preset.theme &&
                  settings.paletteId === preset.paletteId;
                const presetStyle = getCompanyProfileStyle({
                  ...DEFAULT_COMPANY_PROFILE_SETTINGS,
                  heroLayout: preset.heroLayout,
                  theme: preset.theme,
                  paletteId: preset.paletteId,
                  primaryColor: preset.primaryColor,
                  accentColor: preset.accentColor,
                });
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => applyPresentationPreset(preset)}
                    className={`rounded-xl border p-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div
                      className="mb-2 flex h-14 items-end overflow-hidden rounded-lg border border-border bg-background p-2"
                      style={presetStyle}
                    >
                      <span className="flex gap-1">
                        <span className="h-4 w-4 rounded-full bg-primary" />
                        <span className="h-4 w-4 rounded-full bg-accent" />
                        <span className="h-4 w-10 rounded-full bg-muted-foreground/30" />
                      </span>
                    </div>
                    <span className="block text-xs font-semibold">{preset.label}</span>
                    <span className="mt-1 block text-[11px] leading-snug text-muted-foreground">
                      {preset.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold">Foto de capa e logo</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                A capa é a foto grande do perfil; a logo aparece em selo sobre ela. Sem enviar,
                continua valendo a imagem atual da empresa.
              </p>
            </div>
            {imageField('cover', 'Foto de capa', 'Foto da empresa, do trabalho ou do espaço.', coverUrl, () =>
              setCoverUrl(null),
            )}
            {imageField('logo', 'Logo', 'Logo da empresa, de preferência quadrada.', logoUrl, () =>
              setLogoUrl(null),
            )}
            <div className="space-y-2">
              <Label htmlFor="profile-cover-focus">Ponto focal da capa</Label>
              <Select
                value={settings.coverFocus}
                onValueChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    coverFocus: value as ProfileCoverFocus,
                  }))
                }
              >
                <SelectTrigger id="profile-cover-focus">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROFILE_COVER_FOCUS_IDS.map((focus) => (
                    <SelectItem key={focus} value={focus}>
                      {PROFILE_COVER_FOCUS_LABELS[focus]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Escolha qual parte da foto não pode ser cortada.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-theme">Tema do perfil</Label>
            <Select value={settings.theme} onValueChange={changeTheme}>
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

          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold">Paleta de cores</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Combinações prontas e legíveis em todos os temas.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(PROFILE_PALETTES).map(([id, palette]) => {
                const isActive = settings.paletteId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => applyPalette(id)}
                    className={`flex items-center gap-2 rounded-lg border p-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <span className="flex shrink-0 -space-x-1">
                      <span
                        className="h-5 w-5 rounded-full border border-black/10"
                        style={{ backgroundColor: palette.primaryColor }}
                      />
                      <span
                        className="h-5 w-5 rounded-full border border-black/10"
                        style={{ backgroundColor: palette.accentColor }}
                      />
                    </span>
                    {palette.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-primary-color">Cor principal personalizada</Label>
              <div className="flex items-center gap-3">
                <input
                  id="profile-primary-color"
                  type="color"
                  value={primaryColor}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...current,
                      paletteId: null,
                      primaryColor: event.target.value,
                    }))
                  }
                  className="h-10 w-14 cursor-pointer rounded-md border border-border bg-background p-1"
                />
                <span className="text-sm text-muted-foreground">{primaryColor}</span>
              </div>
              {!primaryReadable && (
                <p className="text-xs text-amber-600 dark:text-amber-400" role="alert">
                  Essa cor fica pouco legível neste tema, então o perfil ajusta o tom
                  automaticamente para o cliente conseguir ler.
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-accent-color">Cor de destaque personalizada</Label>
              <div className="flex items-center gap-3">
                <input
                  id="profile-accent-color"
                  type="color"
                  value={settings.accentColor || themePreset.accentColor}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...current,
                      paletteId: null,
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

          <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
            <div>
              <p className="text-sm font-medium">Botão flutuante de WhatsApp no celular</p>
              <p className="text-xs text-muted-foreground">
                Botão redondo fixo na tela do celular, para o cliente chamar sem rolar o perfil.
              </p>
            </div>
            <Switch
              checked={settings.floatingWhatsapp}
              onCheckedChange={(checked) =>
                setSettings((current) => ({ ...current, floatingWhatsapp: checked }))
              }
              aria-label="Mostrar botão flutuante de WhatsApp no celular"
            />
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold">Seções do perfil</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Arraste para reordenar ou use as setas. Ocultar uma seção só muda o visual: a
                descrição e o contato continuam na página para o Google e as IAs encontrarem sua
                empresa.
              </p>
            </div>
            <div className="space-y-2">
              {settings.sectionOrder.map((section, index) => {
                const isVisible = !settings.hiddenSections.includes(section);
                const isRequired = section === 'contact';
                return (
                  <div
                    key={section}
                    draggable
                    onDragStart={() => setDraggedSection(section)}
                    onDragEnd={() => setDraggedSection(null)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => dropSection(section)}
                    className={`flex items-center gap-3 rounded-lg border border-border p-3 ${
                      draggedSection === section ? 'opacity-50' : ''
                    }`}
                  >
                    <GripVertical
                      className="h-4 w-4 shrink-0 cursor-grab text-muted-foreground"
                      aria-hidden="true"
                    />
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
              onClick={() => {
                setSettings({ ...DEFAULT_COMPANY_PROFILE_SETTINGS });
                setCoverUrl(null);
                setLogoUrl(null);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Restaurar padrão
            </Button>
            <Button
              type="button"
              disabled={isSaving || uploading !== null}
              onClick={() =>
                onSave({ profile_settings: settings, cover_url: coverUrl, logo_url: logoUrl })
              }
            >
              {isSaving ? 'Salvando...' : 'Salvar personalização'}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">Prévia ao vivo do perfil</h3>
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
            <CompanyProfilePreview
              company={company}
              settings={settings}
              coverUrl={coverUrl}
              logoUrl={logoUrl}
              mode={previewMode}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            A prévia usa a foto, a logo, a descrição, os serviços, os produtos e as perguntas
            frequentes reais da sua empresa. Salve para publicar o visual no perfil.
          </p>
        </div>
      </div>
    </section>
  );
}
