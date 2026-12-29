import { describe, expect, it } from 'vitest';
import {
  COMPANY_PROFILE_THEME_IDS,
  COMPANY_PROFILE_THEMES,
  DEFAULT_COMPANY_PROFILE_SETTINGS,
  PROFILE_PALETTES,
  PROFILE_PRESENTATION_PRESETS,
  adjustColorForContrast,
  contrastRatio,
  getCompanyProfileCssText,
  getCompanyProfileStyle,
  isColorReadableOnTheme,
  normalizeCompanyProfileSettings,
} from './companyProfileSettings';

describe('company profile settings', () => {
  it('keeps readable foreground colors for custom colors', () => {
    const style = getCompanyProfileStyle({
      ...DEFAULT_COMPANY_PROFILE_SETTINGS,
      theme: 'light',
      primaryColor: '#ffffff',
      accentColor: '#000000',
    });

    // Branco sobre tema claro é escurecido automaticamente até ficar
    // legível; o texto sobre ele passa a ser branco.
    expect(style['--primary-foreground']).toBe('0 0% 100%');
    expect(style['--accent-foreground']).toBe('0 0% 100%');
  });

  it('falls back to the default layout when saved settings are invalid', () => {
    expect(
      normalizeCompanyProfileSettings({
        ...DEFAULT_COMPANY_PROFILE_SETTINGS,
        hiddenSections: ['contact'],
      }),
    ).toEqual(DEFAULT_COMPANY_PROFILE_SETTINGS);
  });

  it('adds the default hero layout to previously saved settings', () => {
    const savedBeforeLayoutOption = {
      theme: 'warm',
      primaryColor: '#a64b2a',
      accentColor: null,
      sectionOrder: [...DEFAULT_COMPANY_PROFILE_SETTINGS.sectionOrder],
      hiddenSections: ['social'],
    };

    expect(normalizeCompanyProfileSettings(savedBeforeLayoutOption)).toMatchObject({
      heroLayout: 'cover',
      theme: 'warm',
      primaryColor: '#a64b2a',
    });
  });

  it('adds the gallery to previously saved section orders without reordering them', () => {
    const savedBeforeGallery = {
      theme: 'warm',
      primaryColor: null,
      accentColor: null,
      sectionOrder: ['social', 'description', 'businessHours', 'products', 'location', 'contact'],
      hiddenSections: [],
    };

    expect(normalizeCompanyProfileSettings(savedBeforeGallery).sectionOrder).toEqual([
      ...savedBeforeGallery.sectionOrder,
      'services',
      'gallery',
      'faq',
    ]);
  });
  it('adds palette, cover focus and floating WhatsApp defaults to old settings', () => {
    const normalized = normalizeCompanyProfileSettings({
      theme: 'light',
      primaryColor: null,
      accentColor: null,
      sectionOrder: ['description', 'contact'],
      hiddenSections: [],
    });
    expect(normalized.paletteId).toBeNull();
    expect(normalized.coverFocus).toBe('center');
    expect(normalized.floatingWhatsapp).toBe(false);
    expect(normalized.sectionOrder).toContain('services');
    expect(normalized.sectionOrder).toContain('faq');
  });

  it('every curated palette reaches AA contrast on every theme after adjustment', () => {
    for (const palette of Object.values(PROFILE_PALETTES)) {
      for (const theme of COMPANY_PROFILE_THEME_IDS) {
        const background = COMPANY_PROFILE_THEMES[theme].backgroundHex;
        const adjusted = adjustColorForContrast(palette.primaryColor, background);
        expect(contrastRatio(adjusted, background)).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(Object.keys(PROFILE_PALETTES).length).toBeGreaterThanOrEqual(8);
  });

  it('flags an unreadable custom color and adjusts it', () => {
    expect(isColorReadableOnTheme('#ffff00', 'light')).toBe(false);
    const adjusted = adjustColorForContrast('#ffff00', '#ffffff');
    expect(contrastRatio(adjusted, '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(isColorReadableOnTheme('#eab308', 'dark')).toBe(true);
  });

  it('has segment presets that all point to a real palette', () => {
    expect(Object.keys(PROFILE_PRESENTATION_PRESETS).length).toBeGreaterThanOrEqual(6);
    for (const preset of Object.values(PROFILE_PRESENTATION_PRESETS)) {
      expect(PROFILE_PALETTES[preset.paletteId]).toBeDefined();
      expect(preset.primaryColor).toBe(PROFILE_PALETTES[preset.paletteId].primaryColor);
    }
  });

  it('exports CSS variables for the server-rendered profile', () => {
    const css = getCompanyProfileCssText({
      ...DEFAULT_COMPANY_PROFILE_SETTINGS,
      theme: 'light',
      paletteId: 'verde',
      primaryColor: PROFILE_PALETTES.verde.primaryColor,
      accentColor: PROFILE_PALETTES.verde.accentColor,
    });
    expect(css).toContain('--background: 0 0% 100%;');
    expect(css).toContain('--primary:');
    expect(css).toContain('background-color: hsl(var(--background));');
  });
});
