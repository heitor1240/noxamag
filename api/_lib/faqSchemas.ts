import { z } from 'zod';

const faqFields = {
  question: z.string().trim().min(1).max(200),
  answer: z.string().trim().min(1).max(2000),
  display_order: z.number().int().min(0).max(999).optional(),
  is_active: z.boolean().optional(),
};

export const createCompanyFaqSchema = z.object(faqFields).strict();

export const updateCompanyFaqRequestSchema = z
  .object(faqFields)
  .partial()
  .extend({ id: z.string().uuid() })
  .strict()
  .refine((value) => Object.keys(value).some((key) => key !== 'id'));

export const deleteCompanyFaqSchema = z
  .object({
    id: z.string().uuid(),
  })
  .strict();
