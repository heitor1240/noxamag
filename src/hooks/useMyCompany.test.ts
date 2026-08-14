import { describe, expect, it } from 'vitest';
import { buildDemoCompanyPayload } from './useMyCompany';

describe('buildDemoCompanyPayload', () => {
  it('includes city, address, instagram and google review links in the demo payload', () => {
    const payload = buildDemoCompanyPayload({
      title: 'Studio Flor',
      segment: 'Beleza',
      whatsapp_number: '(47) 99999-1234',
      city: 'Balneário Camboriú',
      address: 'Rua das Flores, 123 - Centro',
      instagram_url: 'https://instagram.com/studioflor',
      google_review_url: 'https://maps.google.com/?q=studio+flor',
    });

    expect(payload.city).toBe('Balneário Camboriú');
    expect(payload.address).toBe('Rua das Flores, 123 - Centro');
    expect(payload.google_review_url).toBe('https://maps.google.com/?q=studio+flor');
    expect(payload.social_media).toEqual({
      instagram: 'https://instagram.com/studioflor',
    });
    expect(payload.whatsapp_number).toBe('47999991234');
  });
});
