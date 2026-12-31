import { z } from 'zod';
import { companyGalleryItemsSchema } from '../../src/lib/companyGallery.js';
import { companyProfileSettingsSchema } from '../../src/lib/companyProfileSettings.js';
import { normalizeBrazilianWhatsApp } from '../../src/lib/whatsapp.js';

const httpsUrl = z
  .string()
  .trim()
  .max(2048)
  .url()
  .refine((value) => value.startsWith('https://') || value.startsWith('http://'));

const optionalText = (max: number) => z.string().trim().max(max).optional();
const optionalUrl = httpsUrl.or(z.literal('')).optional();
const socialMediaSchema = z
  .object({
    facebook: optionalUrl,
    instagram: optionalUrl,
    linkedin: optionalUrl,
    youtube: optionalUrl,
    tiktok: optionalUrl,
    pinterest: optionalUrl,
  })
  .partial()
  .strict()
  .nullable();
const demoSocialMediaSchema = z.object({ instagram: optionalUrl }).partial().strict().nullable();
const dayHoursSchema = z
  .object({
    open: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
    close: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
    is24h: z.boolean().optional(),
  })
  .strict();
const businessHoursSchema = z
  .record(z.union([dayHoursSchema, z.null()]))
  .refine((hours) =>
    Object.keys(hours).every((day) =>
      ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].includes(day),
    ),
  );
const stringList = (maxItems: number) => z.array(z.string().trim().min(1).max(100)).max(maxItems);

const baseCompanyUpdateFields = {
  title: z.string().trim().min(2).max(100),
  segment: z.string().trim().min(2).max(60),
  whatsapp_number: z
    .string()
    .trim()
    .transform((value, ctx) => {
      const normalized = normalizeBrazilianWhatsApp(value);
      if (!normalized) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            'WhatsApp inválido: informe DDD + número (celular com 9 dígitos ou fixo com 8), com ou sem o 55.',
        });
        return z.NEVER;
      }
      return normalized;
    }),
  city: optionalText(100),
  address: optionalText(300),
  website_url: optionalUrl,
  google_review_url: optionalUrl,
  image_url: optionalUrl,
  cover_url: optionalUrl.nullable(),
  logo_url: optionalUrl.nullable(),
  description: optionalText(5000),
  profile_settings: companyProfileSettingsSchema,
};

export const createDemoCompanySchema = z
  .object({
    title: z.string().trim().min(2).max(100),
    segment: z.string().trim().min(2).max(60),
    whatsapp_number: z
    .string()
    .trim()
    .transform((value, ctx) => {
      const normalized = normalizeBrazilianWhatsApp(value);
      if (!normalized) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            'WhatsApp inválido: informe DDD + número (celular com 9 dígitos ou fixo com 8), com ou sem o 55.',
        });
        return z.NEVER;
      }
      return normalized;
    }),
    image_url: optionalUrl,
    description: optionalText(5000),
    city: optionalText(100),
    address: optionalText(300),
    instagram_url: optionalUrl,
    google_review_url: optionalUrl,
    website_url: optionalUrl,
  })
  .strict();

export const updateDemoCompanySchema = z
  .object({
    ...baseCompanyUpdateFields,
    social_media: demoSocialMediaSchema,
  })
  .partial()
  .strict();

export const updatePremiumCompanySchema = z
  .object({
    ...baseCompanyUpdateFields,
    gallery_items: companyGalleryItemsSchema,
    subtitle: optionalText(200),
    cities: stringList(40),
    subcategory: z.string().trim().max(100).nullable(),
    subcategories: stringList(40),
    business_hours: businessHoursSchema,
    social_media: socialMediaSchema,
    keywords: stringList(50),
    google_rating: z.number().min(0).max(5).nullable(),
    google_review_count: z.number().int().min(0).max(10000000).nullable(),
    google_rating_updated_at: z.string().datetime().nullable(),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
  })
  .partial()
  .strict();
