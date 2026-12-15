import type { CSSProperties } from 'react';
import { z } from 'zod';

export const PROFILE_SECTION_IDS = [
  'social',
  'businessHours',
  'description',
  'gallery',
  'products',
  'location',
  'contact',
] as const;

export type ProfileSectionId = (typeof PROFILE_SECTION_IDS)[number];
export const COMPANY_PROFILE_THEME_IDS = ['site', 'light', 'warm', 'dark'] as const;
export type CompanyProfileTheme = (typeof COMPANY_PROFILE_THEME_IDS)[number];
export const PROFILE_HERO_LAYOUT_IDS = ['cover', 'editorial', 'compact'] as const;
export type ProfileHeroLayout = (typeof PROFILE_HERO_LAYOUT_IDS)[number];

const profileSectionSchema = z.enum(PROFILE_SECTION_IDS);

export const companyProfileSettingsSchema = z
  .object({
    heroLayout: z.enum(PROFILE_HERO_LAYOUT_IDS).default('cover'),
    theme: z.enum(COMPANY_PROFILE_THEME_IDS),
    primaryColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .nullable(),
    accentColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .nullable(),
    sectionOrder: z
      .array(profileSectionSchema)
      .min(PROFILE_SECTION_IDS.length - 1)
      .max(PROFILE_SECTION_IDS.length)
      .refine((sections) => new Set(sections).size === sections.length),
    hiddenSections: z
      .array(profileSectionSchema)
      .max(PROFILE_SECTION_IDS.length - 1)
      .refine((sections) => new Set(sections).size === sections.length)
      .refine((sections) => !sections.includes('contact')),
  })
  .strict()
  .transform((settings) => {
    const sectionOrder = [...settings.sectionOrder];
    for (const section of PROFILE_SECTION_IDS) {
      if (!sectionOrder.includes(section)) sectionOrder.push(section);
    }
    return { ...settings, sectionOrder };
  });

export type CompanyProfileSettings = z.infer<typeof companyProfileSettingsSchema>;

export const DEFAULT_COMPANY_PROFILE_SETTINGS: CompanyProfileSettings = {
  heroLayout: 'cover',
  theme: 'site',
  primaryColor: null,
  accentColor: null,
  sectionOrder: [...PROFILE_SECTION_IDS],
  hiddenSections: [],
};

export const PROFILE_SECTION_LABELS: Record<ProfileSectionId, string> = {
  social: 'Redes sociais',
  businessHours: 'Horário de funcionamento',
  description: 'Sobre a empresa',
  gallery: 'Galeria de fotos',
  products: 'Produtos',
  location: 'Localização',
  contact: 'Contato',
};

interface PresentationPreset {
  label: string;
  description: string;
  heroLayout: ProfileHeroLayout;
  theme: CompanyProfileTheme;
  primaryColor: string;
  accentColor: string;
}

export const PROFILE_PRESENTATION_PRESETS: Record<string, PresentationPreset> = {
  immersive: {
    label: 'Impacto',
    description: 'Foto em destaque e uma capa marcante.',
    heroLayout: 'cover',
    theme: 'dark',
    primaryColor: '#eab308',
    accentColor: '#34343a',
  },
  editorial: {
    label: 'Editorial',
    description: 'Visual elegante com texto ao lado da foto.',
    heroLayout: 'editorial',
    theme: 'light',
    primaryColor: '#315b4b',
    accentColor: '#e5efe9',
  },
  compact: {
    label: 'Essencial',
    description: 'Apresentação compacta que prioriza as informações.',
    heroLayout: 'compact',
    theme: 'warm',
    primaryColor: '#a64b2a',
    accentColor: '#f2dfd5',
  },
};

interface ProfileStyle extends CSSProperties {
  '--background'?: string;
  '--foreground'?: string;
  '--card'?: string;
  '--card-foreground'?: string;
  '--popover'?: string;
  '--popover-foreground'?: string;
  '--secondary'?: string;
  '--secondary-foreground'?: string;
  '--muted'?: string;
  '--muted-foreground'?: string;
  '--border'?: string;
  '--input'?: string;
  '--primary'?: string;
  '--primary-foreground'?: string;
  '--accent'?: string;
  '--accent-foreground'?: string;
  '--ring'?: string;
}

interface ThemePreset {
  label: string;
  primaryColor: string;
  accentColor: string;
  style: ProfileStyle;
}

export const COMPANY_PROFILE_THEMES: Record<CompanyProfileTheme, ThemePreset> = {
  site: {
    label: 'Padrão NoxaMag',
    primaryColor: '#eab308',
    accentColor: '#eab308',
    style: {},
  },
  light: {
    label: 'Claro',
    primaryColor: '#b48700',
    accentColor: '#f4e7b5',
    style: {
      '--background': '0 0% 100%',
      '--foreground': '222 30% 12%',
      '--card': '0 0% 99%',
      '--card-foreground': '222 30% 12%',
      '--popover': '0 0% 100%',
      '--popover-foreground': '222 30% 12%',
      '--secondary': '210 20% 95%',
      '--secondary-foreground': '222 30% 12%',
      '--muted': '210 20% 95%',
      '--muted-foreground': '215 16% 42%',
      '--border': '214 25% 88%',
      '--input': '210 20% 96%',
    },
  },
  warm: {
    label: 'Aconchegante',
    primaryColor: '#a64b2a',
    accentColor: '#f2dfd5',
    style: {
      '--background': '36 45% 97%',
      '--foreground': '25 28% 14%',
      '--card': '36 55% 99%',
      '--card-foreground': '25 28% 14%',
      '--popover': '36 55% 99%',
      '--popover-foreground': '25 28% 14%',
      '--secondary': '32 32% 92%',
      '--secondary-foreground': '25 28% 14%',
      '--muted': '32 32% 92%',
      '--muted-foreground': '25 12% 40%',
      '--border': '30 24% 85%',
      '--input': '32 32% 94%',
    },
  },
  dark: {
    label: 'Noturno',
    primaryColor: '#eab308',
    accentColor: '#34343a',
    style: {
      '--background': '225 24% 10%',
      '--foreground': '210 25% 97%',
      '--card': '225 22% 14%',
      '--card-foreground': '210 25% 97%',
      '--popover': '225 22% 14%',
      '--popover-foreground': '210 25% 97%',
      '--secondary': '225 18% 20%',
      '--secondary-foreground': '210 25% 97%',
      '--muted': '225 18% 20%',
      '--muted-foreground': '215 15% 70%',
      '--border': '220 17% 27%',
      '--input': '225 18% 18%',
    },
  },
};

export function isCompanyProfileTheme(value: string): value is CompanyProfileTheme {
  return Object.prototype.hasOwnProperty.call(COMPANY_PROFILE_THEMES, value);
}

export function normalizeCompanyProfileSettings(value: unknown): CompanyProfileSettings {
  const parsed = companyProfileSettingsSchema.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_COMPANY_PROFILE_SETTINGS;
}

function hexToHsl(hex: string): string {
  const value = hex.slice(1);
  const red = parseInt(value.slice(0, 2), 16) / 255;
  const green = parseInt(value.slice(2, 4), 16) / 255;
  const blue = parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;

  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }

  return `${Math.round(hue)} ${Math.round(saturation * 100)}% ${Math.round(lightness * 100)}%`;
}

function readableForeground(hex: string): string {
  const value = hex.slice(1);
  const channels = [0, 2, 4].map((start) => parseInt(value.slice(start, start + 2), 16) / 255);
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
  const whiteContrast = 1.05 / (luminance + 0.05);
  const darkContrast = (luminance + 0.05) / 0.05;

  return darkContrast >= whiteContrast ? '0 0% 8%' : '0 0% 100%';
}

export function getCompanyProfileStyle(settings: CompanyProfileSettings): ProfileStyle {
  const preset = COMPANY_PROFILE_THEMES[settings.theme];
  const style: ProfileStyle = { ...preset.style };
  const primaryColor =
    settings.primaryColor ?? (settings.theme === 'site' ? null : preset.primaryColor);
  const accentColor =
    settings.accentColor ?? (settings.theme === 'site' ? null : preset.accentColor);

  if (primaryColor) {
    const primary = hexToHsl(primaryColor);
    style['--primary'] = primary;
    style['--primary-foreground'] = readableForeground(primaryColor);
    style['--ring'] = primary;
  }

  if (accentColor) {
    style['--accent'] = hexToHsl(accentColor);
    style['--accent-foreground'] = readableForeground(accentColor);
  }

  return style;
}
