import type { CSSProperties } from 'react';
import { z } from 'zod';

export const PROFILE_SECTION_IDS = [
  'social',
  'businessHours',
  'description',
  'services',
  'gallery',
  'products',
  'faq',
  'location',
  'contact',
] as const;

export const PROFILE_COVER_FOCUS_IDS = ['center', 'top', 'bottom'] as const;
export type ProfileCoverFocus = (typeof PROFILE_COVER_FOCUS_IDS)[number];
export const PROFILE_COVER_FOCUS_LABELS: Record<ProfileCoverFocus, string> = {
  center: 'Centro da foto',
  top: 'Topo da foto',
  bottom: 'Base da foto',
};
export const PROFILE_COVER_FOCUS_POSITION: Record<ProfileCoverFocus, string> = {
  center: 'center',
  top: 'top',
  bottom: 'bottom',
};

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
    paletteId: z.string().max(60).nullable().default(null),
    coverFocus: z.enum(PROFILE_COVER_FOCUS_IDS).default('center'),
    floatingWhatsapp: z.boolean().default(false),
    sectionOrder: z
      .array(profileSectionSchema)
      // Ordens salvas antes de novas seções existirem têm menos itens;
      // o transform abaixo completa com as seções que faltam.
      .min(1)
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
  paletteId: null,
  coverFocus: 'center',
  floatingWhatsapp: false,
  sectionOrder: [...PROFILE_SECTION_IDS],
  hiddenSections: [],
};

export const PROFILE_SECTION_LABELS: Record<ProfileSectionId, string> = {
  social: 'Redes sociais',
  businessHours: 'Horário de funcionamento',
  description: 'Sobre a empresa',
  services: 'Serviços',
  gallery: 'Galeria de fotos',
  products: 'Produtos',
  faq: 'Perguntas frequentes',
  location: 'Localização',
  contact: 'Contato',
};

export interface ProfilePalette {
  label: string;
  primaryColor: string;
  accentColor: string;
}

/**
 * Paletas curadas: o dono escolhe uma combinação pronta em vez de
 * montar cor por cor. A cor principal é ajustada automaticamente
 * (clareada ou escurecida) até atingir contraste AA (4.5:1) sobre o
 * fundo do tema escolhido — ver adjustColorForContrast.
 */
export const PROFILE_PALETTES: Record<string, ProfilePalette> = {
  noxamag: { label: 'Preto e amarelo NoxaMag', primaryColor: '#b48700', accentColor: '#f4e7b5' },
  verde: { label: 'Verde jardinagem', primaryColor: '#2e7d32', accentColor: '#dff2e3' },
  azul: { label: 'Azul confiança', primaryColor: '#1565c0', accentColor: '#dbeafe' },
  terracota: { label: 'Terracota', primaryColor: '#a64b2a', accentColor: '#f2dfd5' },
  roxo: { label: 'Roxo beleza', primaryColor: '#7b1fa2', accentColor: '#f3e5f5' },
  vermelho: { label: 'Vermelho oficina', primaryColor: '#c62828', accentColor: '#fde8e8' },
  laranja: { label: 'Laranja alimentação', primaryColor: '#d84315', accentColor: '#fdebd7' },
  turquesa: { label: 'Turquesa clínica', primaryColor: '#00796b', accentColor: '#d9f2ec' },
  grafite: { label: 'Grafite', primaryColor: '#37474f', accentColor: '#e8edf0' },
  rosa: { label: 'Rosa', primaryColor: '#ad1457', accentColor: '#fce4ec' },
};

interface PresentationPreset {
  label: string;
  description: string;
  heroLayout: ProfileHeroLayout;
  theme: CompanyProfileTheme;
  paletteId: string;
  primaryColor: string;
  accentColor: string;
}

function preset(
  label: string,
  description: string,
  heroLayout: ProfileHeroLayout,
  theme: CompanyProfileTheme,
  paletteId: string,
): PresentationPreset {
  const palette = PROFILE_PALETTES[paletteId];
  return {
    label,
    description,
    heroLayout,
    theme,
    paletteId,
    primaryColor: palette.primaryColor,
    accentColor: palette.accentColor,
  };
}

export const PROFILE_PRESENTATION_PRESETS: Record<string, PresentationPreset> = {
  immersive: preset('Impacto', 'Foto em destaque e uma capa marcante.', 'cover', 'dark', 'noxamag'),
  editorial: preset('Editorial', 'Visual elegante com texto ao lado da foto.', 'editorial', 'light', 'verde'),
  compact: preset('Essencial', 'Apresentação compacta que prioriza as informações.', 'compact', 'warm', 'terracota'),
  agro: preset('Agro e jardinagem', 'Verde forte com foto grande do trabalho.', 'cover', 'light', 'verde'),
  beleza: preset('Beleza e estética', 'Roxo elegante, foto ao lado do texto.', 'editorial', 'light', 'roxo'),
  oficina: preset('Oficina e auto', 'Vermelho direto, capa cheia e tema escuro.', 'cover', 'dark', 'vermelho'),
  alimentacao: preset('Alimentação', 'Laranja acolhedor em tema quente.', 'editorial', 'warm', 'laranja'),
  clinica: preset('Clínica e saúde', 'Turquesa limpo e confiável.', 'compact', 'light', 'turquesa'),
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
  /** Fundo do tema em hex, usado só para checar/ajustar contraste. */
  backgroundHex: string;
  style: ProfileStyle;
}

export const COMPANY_PROFILE_THEMES: Record<CompanyProfileTheme, ThemePreset> = {
  site: {
    label: 'Padrão NoxaMag',
    primaryColor: '#eab308',
    accentColor: '#eab308',
    backgroundHex: '#050505',
    style: {},
  },
  light: {
    label: 'Claro',
    primaryColor: '#b48700',
    accentColor: '#f4e7b5',
    backgroundHex: '#ffffff',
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
    backgroundHex: '#fbf7f0',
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
    backgroundHex: '#141a26',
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


function hexChannels(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((start) => parseInt(value.slice(start, start + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function relativeLuminance(hex: string): number {
  const [red, green, blue] = hexChannels(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

/** Contraste WCAG entre duas cores hex (1 a 21). */
export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const foreground = relativeLuminance(foregroundHex);
  const background = relativeLuminance(backgroundHex);
  const lighter = Math.max(foreground, background);
  const darker = Math.min(foreground, background);
  return (lighter + 0.05) / (darker + 0.05);
}

function mixHex(hex: string, target: string, amount: number): string {
  const from = hexChannels(hex);
  const to = hexChannels(target);
  const mixed = from.map((channel, index) =>
    Math.round(channel + (to[index] - channel) * amount),
  );
  return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Ajusta a cor (escurece em fundo claro, clareia em fundo escuro) até
 * atingir o contraste mínimo sobre o fundo. É o que impede o dono de
 * deixar o perfil ilegível com uma cor livre clara demais.
 */
export function adjustColorForContrast(
  hex: string,
  backgroundHex: string,
  minimum = 4.5,
): string {
  if (contrastRatio(hex, backgroundHex) >= minimum) return hex;
  const target = relativeLuminance(backgroundHex) > 0.18 ? '#000000' : '#ffffff';
  for (let step = 1; step <= 20; step += 1) {
    const candidate = mixHex(hex, target, step / 20);
    if (contrastRatio(candidate, backgroundHex) >= minimum) return candidate;
  }
  return target;
}

/** A cor, do jeito que o dono escolheu, já é legível sobre o tema? */
export function isColorReadableOnTheme(hex: string, theme: CompanyProfileTheme): boolean {
  return contrastRatio(hex, COMPANY_PROFILE_THEMES[theme].backgroundHex) >= 4.5;
}

export function getCompanyProfileStyle(settings: CompanyProfileSettings): ProfileStyle {
  const preset = COMPANY_PROFILE_THEMES[settings.theme];
  const style: ProfileStyle = { ...preset.style };
  const primaryColor =
    settings.primaryColor ?? (settings.theme === 'site' ? null : preset.primaryColor);
  const accentColor =
    settings.accentColor ?? (settings.theme === 'site' ? null : preset.accentColor);

  if (primaryColor) {
    // A cor principal também aparece como texto/ícone sobre o fundo do
    // tema; sem ajuste, amarelo claro num tema claro some da tela.
    const adjusted = adjustColorForContrast(primaryColor, preset.backgroundHex);
    const primary = hexToHsl(adjusted);
    style['--primary'] = primary;
    style['--primary-foreground'] = readableForeground(adjusted);
    style['--ring'] = primary;
  }

  if (accentColor) {
    style['--accent'] = hexToHsl(accentColor);
    style['--accent-foreground'] = readableForeground(accentColor);
  }

  return style;
}

/**
 * Mesmas variáveis do perfil React como texto CSS, para o HTML do
 * servidor (api/_lib/publicPage.ts) mostrar a mesma personalização
 * que a pessoa vê — sem remover conteúdo nenhum da página.
 */
export function getCompanyProfileCssText(settings: CompanyProfileSettings): string {
  const style = getCompanyProfileStyle(settings);
  const declarations = Object.entries(style)
    .filter(([, value]) => typeof value === 'string')
    .map(([property, value]) => `${property}: ${value};`);
  if (settings.theme === 'site') {
    // No React o tema padrão vem do CSS global (fundo escuro); no
    // servidor as variáveis precisam ir explícitas no elemento.
    declarations.unshift(
      '--background: 0 0% 2%;',
      '--foreground: 0 0% 98%;',
      '--card: 0 0% 6%;',
      '--card-foreground: 0 0% 98%;',
      '--muted: 0 0% 12%;',
      '--muted-foreground: 0 0% 65%;',
      '--border: 0 0% 14%;',
      '--primary: 45 93% 58%;',
      '--primary-foreground: 0 0% 5%;',
      '--accent: 45 93% 58%;',
      '--accent-foreground: 0 0% 0%;',
    );
  }
  declarations.push(
    'background-color: hsl(var(--background));',
    'color: hsl(var(--foreground));',
  );
  return declarations.join(' ');
}
