import { describe, expect, it } from 'vitest';
import {
  companyGalleryItemsSchema,
  getCompanyGalleryVideoEmbedUrl,
  getCompanyGalleryVideoThumbnailUrl,
  normalizeCompanyGalleryItems,
  type CompanyGalleryItem,
} from './companyGallery';

const galleryItem = (index: number): CompanyGalleryItem => ({
  id: `00000000-0000-4000-8000-${index.toString().padStart(12, '0')}`,
  type: 'image',
  url: `https://example.com/${index}.jpg`,
});

describe('company gallery', () => {
  it('converts supported YouTube and Vimeo links to safe embed URLs', () => {
    expect(getCompanyGalleryVideoEmbedUrl('https://youtu.be/abcdefghijk')).toBe(
      'https://www.youtube-nocookie.com/embed/abcdefghijk',
    );
    expect(getCompanyGalleryVideoEmbedUrl('https://vimeo.com/123456')).toBe(
      'https://player.vimeo.com/video/123456',
    );
    expect(getCompanyGalleryVideoEmbedUrl('https://example.com/video')).toBeNull();
    expect(getCompanyGalleryVideoEmbedUrl('http://youtu.be/abcdefghijk')).toBeNull();
    expect(getCompanyGalleryVideoThumbnailUrl('https://youtu.be/abcdefghijk')).toBe(
      'https://img.youtube.com/vi/abcdefghijk/hqdefault.jpg',
    );
  });

  it('enforces the item limit, unique ids, and safe video links', () => {
    expect(
      companyGalleryItemsSchema.safeParse(Array.from({ length: 8 }, (_, i) => galleryItem(i)))
        .success,
    ).toBe(true);
    expect(
      companyGalleryItemsSchema.safeParse(Array.from({ length: 9 }, (_, i) => galleryItem(i)))
        .success,
    ).toBe(false);
    expect(companyGalleryItemsSchema.safeParse([galleryItem(1), galleryItem(1)]).success).toBe(
      false,
    );
    expect(
      companyGalleryItemsSchema.safeParse([
        { ...galleryItem(1), type: 'video', url: 'https://example.com/watch' },
      ]).success,
    ).toBe(false);
  });

  it('normalizes malformed saved data to an empty gallery', () => {
    expect(normalizeCompanyGalleryItems({ type: 'image' })).toEqual([]);
  });
});
