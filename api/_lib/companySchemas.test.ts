import { describe, expect, it } from 'vitest';
import { updateDemoCompanySchema, updatePremiumCompanySchema } from './companySchemas';

const galleryItems = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    type: 'image',
    url: 'https://example.com/photo.jpg',
  },
];

describe('company gallery update access', () => {
  it('allows gallery updates for paid plans and rejects them for Demo', () => {
    expect(updatePremiumCompanySchema.safeParse({ gallery_items: galleryItems }).success).toBe(
      true,
    );
    expect(updateDemoCompanySchema.safeParse({ gallery_items: galleryItems }).success).toBe(false);
  });
});
