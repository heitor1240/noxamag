import { metric } from '@vercel/functions';
import type { TablesInsert, TablesUpdate } from '../../src/integrations/supabase/types.js';
import { slugify } from '../../src/lib/slugify.js';
import { getCompanyForUser } from '../_lib/companyAccess.js';
import {
  ApiError,
  requireAuthenticatedUser,
  sendApiError,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth.js';
import {
  createDemoCompanySchema,
  updateDemoCompanySchema,
  updatePremiumCompanySchema,
} from '../_lib/companySchemas.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const method = ['GET', 'POST', 'PATCH'].includes(req.method || '') ? req.method! : 'other';
  const startedAt = performance.now();
  let outcome: 'success' | 'failure' = 'failure';

  if (!['GET', 'POST', 'PATCH'].includes(req.method || '')) {
    res.setHeader('Allow', 'GET, POST, PATCH');
    res.status(405).json({ error: 'Método não permitido.' });
    metric('company.requests', 1, { method, outcome });
    metric('company.duration_ms', performance.now() - startedAt, { method });
    return;
  }

  try {
    const { supabase, user } = await requireAuthenticatedUser(req);

    if (req.method === 'GET') {
      const company = await getCompanyForUser(supabase, user);
      outcome = 'success';
      res.status(200).json({ company });
      return;
    }

    if (req.method === 'POST') {
      const parsed = createDemoCompanySchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ApiError('Os dados enviados para o cadastro são inválidos.', 400);
      }

      const existingCompany = await getCompanyForUser(supabase, user);
      if (existingCompany) {
        throw new ApiError('Esta conta já possui uma empresa cadastrada.', 409);
      }

      const input = parsed.data;
      const baseSlug = slugify(input.title) || 'empresa';
      const { data: matchingCompanies, error: slugError } = await supabase
        .from('companies')
        .select('slug')
        .ilike('slug', `${baseSlug}%`);

      if (slugError) throw slugError;

      const takenSlugs = new Set((matchingCompanies || []).map((company) => company.slug));
      let slug = baseSlug;
      let suffix = 2;
      while (takenSlugs.has(slug)) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }

      const socialMedia = input.instagram_url ? { instagram: input.instagram_url } : null;
      const company: TablesInsert<'companies'> = {
        title: input.title,
        segment: input.segment,
        whatsapp_number: input.whatsapp_number,
        subtitle: `${input.segment} — perfil em versão Demo`,
        description: input.description || '',
        image_url: input.image_url || '',
        city: input.city || '',
        address: input.address || null,
        google_review_url: input.google_review_url || null,
        website_url: input.website_url || null,
        slug,
        owner_id: user.id,
        plan_type: 'demo',
        is_active: false,
        review_status: 'pending',
        social_media: socialMedia,
        contact_email: user.email || null,
      };

      const { data, error } = await supabase.from('companies').insert(company).select().single();
      if (error?.code === '23505') {
        throw new ApiError(
          'Você já possui uma empresa cadastrada ou o identificador já está em uso.',
          409,
        );
      }
      if (error) throw error;

      outcome = 'success';
      res.status(201).json({ company: data });
      return;
    }

    const company = await getCompanyForUser(supabase, user);
    if (!company) throw new ApiError('Empresa não encontrada.', 404);

    const isPremium = ['premium', 'pro', 'enterprise'].includes(company.plan_type);
    const parsed = isPremium
      ? updatePremiumCompanySchema.safeParse(req.body)
      : updateDemoCompanySchema.safeParse(req.body);
    if (!parsed.success || Object.keys(parsed.data || {}).length === 0) {
      throw new ApiError('Os dados enviados para atualização são inválidos.', 400);
    }

    const updates: TablesUpdate<'companies'> = {
      ...parsed.data,
      whatsapp_number: parsed.data.whatsapp_number?.replace(/\D/g, ''),
    };
    const { data, error } = await supabase
      .from('companies')
      .update(updates)
      .eq('id', company.id)
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new ApiError('Empresa não encontrada.', 404);

    outcome = 'success';
    res.status(200).json({ company: data });
  } catch (error) {
    sendApiError(res, error);
  } finally {
    metric('company.requests', 1, { method, outcome });
    metric('company.duration_ms', performance.now() - startedAt, { method });
  }
}
