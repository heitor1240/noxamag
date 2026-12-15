import { describe, expect, it } from 'vitest';
import {
  createDemoCompanySchema,
  updateDemoCompanySchema,
  updatePremiumCompanySchema,
} from '../../api/_lib/companySchemas';
import {
  createCompanyProductSchema,
  updateCompanyProductRequestSchema,
} from '../../api/_lib/productSchemas';
import { requireAuthenticatedUser } from '../../api/_lib/auth';
import { DEFAULT_COMPANY_PROFILE_SETTINGS } from '../lib/companyProfileSettings';

describe('company API request schemas', () => {
  it('rejects requests without a bearer token', async () => {
    await expect(requireAuthenticatedUser({ headers: {} })).rejects.toMatchObject({
      status: 401,
    });
  });

  describe('company product API request schemas', () => {
    it('accepts a product with optional catalog details', () => {
      const result = createCompanyProductSchema.safeParse({
        name: 'Café especial',
        description: 'Torra média',
        price: 29.9,
        image_url: 'https://example.com/cafe.jpg',
        is_active: true,
      });

      expect(result.success).toBe(true);
    });

    it('rejects negative prices and client-supplied ownership fields', () => {
      expect(
        createCompanyProductSchema.safeParse({
          name: 'Café especial',
          price: -1,
        }).success,
      ).toBe(false);
      expect(
        createCompanyProductSchema.safeParse({
          name: 'Café especial',
          company_id: 'company-id',
        }).success,
      ).toBe(false);
    });

    it('requires at least one editable product field for updates', () => {
      expect(
        updateCompanyProductRequestSchema.safeParse({
          id: '550e8400-e29b-41d4-a716-446655440000',
        }).success,
      ).toBe(false);
      expect(
        updateCompanyProductRequestSchema.safeParse({
          id: '550e8400-e29b-41d4-a716-446655440000',
          is_active: false,
        }).success,
      ).toBe(true);
    });
  });

  it('accepts a valid demo company request', () => {
    const result = createDemoCompanySchema.safeParse({
      title: 'Studio Flor',
      segment: 'Beleza',
      whatsapp_number: '47999991234',
      city: 'Balneário Camboriú',
      address: 'Rua das Flores, 123 - Centro',
      instagram_url: 'https://instagram.com/studioflor',
      google_review_url: 'https://maps.google.com/?q=studio+flor',
    });

    expect(result.success).toBe(true);
  });

  it('rejects client-supplied owner and plan fields when creating a company', () => {
    const result = createDemoCompanySchema.safeParse({
      title: 'Studio Flor',
      segment: 'Beleza',
      whatsapp_number: '47999991234',
      owner_id: 'attacker-id',
      plan_type: 'pro',
    });

    expect(result.success).toBe(false);
  });

  it('rejects premium profile fields for a demo company update', () => {
    const result = updateDemoCompanySchema.safeParse({
      business_hours: { monday: { open: '08:00', close: '18:00' } },
    });
    expect(result.success).toBe(false);
  });

  it('accepts profile customization for demo companies and rejects unsafe section settings', () => {
    expect(
      updateDemoCompanySchema.safeParse({
        profile_settings: DEFAULT_COMPANY_PROFILE_SETTINGS,
      }).success,
    ).toBe(true);

    expect(
      updateDemoCompanySchema.safeParse({
        profile_settings: {
          ...DEFAULT_COMPANY_PROFILE_SETTINGS,
          hiddenSections: ['contact'],
        },
      }).success,
    ).toBe(false);
  });

  it('accepts the full profile fields available to a premium company', () => {
    const result = updatePremiumCompanySchema.safeParse({
      subtitle: 'Atendimento completo',
      cities: ['São Paulo', 'Guarulhos'],
      subcategory: 'Padaria',
      subcategories: ['Pães artesanais'],
      business_hours: { monday: { open: '08:00', close: '18:00' }, sunday: null },
      social_media: { instagram: 'https://instagram.com/studioflor' },
      keywords: ['pães artesanais'],
      latitude: -23.55,
      longitude: -46.63,
    });

    expect(result.success).toBe(true);
  });

  it('does not allow a premium owner to change moderation or billing fields', () => {
    const result = updatePremiumCompanySchema.safeParse({
      plan_type: 'enterprise',
      is_active: true,
      review_status: 'approved',
    });

    expect(result.success).toBe(false);
  });
});
