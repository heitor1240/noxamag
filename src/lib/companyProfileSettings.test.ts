import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COMPANY_PROFILE_SETTINGS,
  getCompanyProfileStyle,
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

    expect(style['--primary-foreground']).toBe('0 0% 8%');
    expect(style['--accent-foreground']).toBe('0 0% 100%');
  });

  it('falls back to the default layout when saved settings are invalid', () => {
    expect(
      normalizeCompanyProfileSettings({
        ...DEFAULT_COMPANY_PROFILE_SETTINGS,
        sectionOrder: ['description'],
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
      'gallery',
    ]);
  });
});
