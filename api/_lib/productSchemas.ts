import { z } from 'zod';

const productFields = {
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(3000).optional(),
  price: z.number().finite().min(0).max(9_999_999_999).nullable().optional(),
  image_url: z
    .string()
    .trim()
    .max(2048)
    .url()
    .refine((value) => value.startsWith('https://') || value.startsWith('http://'))
    .nullable()
    .optional(),
  is_active: z.boolean().optional(),
};

export const createCompanyProductSchema = z.object(productFields).strict();

export const updateCompanyProductRequestSchema = z
  .object(productFields)
  .partial()
  .extend({ id: z.string().uuid() })
  .strict()
  .refine((value) => Object.keys(value).some((key) => key !== 'id'));

export const deleteCompanyProductSchema = z
  .object({
    id: z.string().uuid(),
  })
  .strict();
