import { z } from 'zod';

export const MAX_COMPANY_GALLERY_ITEMS = 8;
export const MAX_COMPANY_GALLERY_IMAGE_SIZE = 5 * 1024 * 1024;
export const COMPANY_GALLERY_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

const secureUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .url()
  .refine((value) => {
    try {
      return new URL(value).protocol === 'https:';
    } catch {
      return false;
    }
  });

function getYouTubeVideoId(url: URL): string | null {
  const hostname = url.hostname.toLowerCase();
  let videoId: string | null = null;

  if (hostname === 'youtu.be') {
    videoId = url.pathname.split('/').filter(Boolean)[0] || null;
  } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(hostname)) {
    if (url.pathname === '/watch') {
      videoId = url.searchParams.get('v');
    } else {
      const [, format, id] = url.pathname.split('/');
      if (['embed', 'shorts', 'live'].includes(format)) videoId = id || null;
    }
  }

  return videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId) ? videoId : null;
}

export function getCompanyGalleryVideoEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return null;

    const youtubeId = getYouTubeVideoId(url);
    if (youtubeId) return `https://www.youtube-nocookie.com/embed/${youtubeId}`;

    const hostname = url.hostname.toLowerCase();
    const segments = url.pathname.split('/').filter(Boolean);
    const isVimeoHost = ['vimeo.com', 'www.vimeo.com'].includes(hostname);
    const isVimeoPlayer = hostname === 'player.vimeo.com' && segments[0] === 'video';
    const vimeoId = isVimeoPlayer ? segments[1] : isVimeoHost ? segments[0] : null;

    if (vimeoId && /^\d{1,12}$/.test(vimeoId)) {
      const privateHash = url.searchParams.get('h');
      const query = privateHash ? `?h=${encodeURIComponent(privateHash)}` : '';
      return `https://player.vimeo.com/video/${vimeoId}${query}`;
    }

    return null;
  } catch {
    return null;
  }
}

export function getCompanyGalleryVideoThumbnailUrl(value: string): string | null {
  try {
    const videoId = getYouTubeVideoId(new URL(value));
    return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;
  } catch {
    return null;
  }
}

const companyGalleryItemSchema = z.discriminatedUnion('type', [
  z
    .object({
      id: z.string().uuid(),
      type: z.literal('image'),
      url: secureUrlSchema,
    })
    .strict(),
  z
    .object({
      id: z.string().uuid(),
      type: z.literal('video'),
      url: secureUrlSchema.refine((value) => getCompanyGalleryVideoEmbedUrl(value) !== null),
    })
    .strict(),
]);

export const companyGalleryItemsSchema = z
  .array(companyGalleryItemSchema)
  .max(MAX_COMPANY_GALLERY_ITEMS)
  .refine((items) => new Set(items.map((item) => item.id)).size === items.length);

export type CompanyGalleryItem = z.infer<typeof companyGalleryItemSchema>;

export function normalizeCompanyGalleryItems(value: unknown): CompanyGalleryItem[] {
  const parsed = companyGalleryItemsSchema.safeParse(value);
  return parsed.success ? parsed.data : [];
}
