import { metric } from '@vercel/functions';
import type { TablesInsert, TablesUpdate } from '../../../src/integrations/supabase/types.js';
import { getCompanyForUser } from '../../_lib/companyAccess.js';
import {
  ApiError,
  requireAuthenticatedUser,
  sendApiError,
  type ApiRequest,
  type ApiResponse,
} from '../../_lib/auth.js';
import {
  createCompanyFaqSchema,
  deleteCompanyFaqSchema,
  updateCompanyFaqRequestSchema,
} from '../../_lib/faqSchemas.js';

const MAX_FAQS = 20;
const ALLOWED_METHODS = ['GET', 'POST', 'PATCH', 'DELETE'];

/**
 * Perguntas frequentes da empresa do usuário autenticado.
 *
 * Mesmo padrão de api/companies/me/products: o token do usuário é
 * validado no servidor e as políticas RLS são aplicadas com o próprio
 * token. A diferença é o plano: o FAQ faz parte do perfil público que
 * buscadores e IAs leem, então não é restrito aos planos pagos; a
 * exibição pública continua controlada por ativação, aprovação e plano
 * diferente de demo nas políticas da tabela.
 */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const method = ALLOWED_METHODS.includes(req.method || '') ? req.method! : 'other';
  const startedAt = performance.now();
  let outcome: 'success' | 'failure' = 'failure';

  try {
    if (!ALLOWED_METHODS.includes(req.method || '')) {
      res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
      throw new ApiError('Método não permitido.', 405);
    }

    const { supabase, user } = await requireAuthenticatedUser(req);
    const company = await getCompanyForUser(supabase, user);
    if (!company) throw new ApiError('Empresa não encontrada.', 404);

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('company_faqs')
        .select('*')
        .eq('company_id', company.id)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (error) throw error;

      outcome = 'success';
      res.status(200).json({ faqs: data || [] });
      return;
    }

    if (req.method === 'POST') {
      const parsed = createCompanyFaqSchema.safeParse(req.body);
      if (!parsed.success) throw new ApiError('Os dados da pergunta são inválidos.', 400);

      const { count, error: countError } = await supabase
        .from('company_faqs')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', company.id);

      if (countError) throw countError;
      if ((count ?? 0) >= MAX_FAQS) {
        throw new ApiError(`O perfil aceita até ${MAX_FAQS} perguntas frequentes.`, 400);
      }

      const input = parsed.data;
      const faq: TablesInsert<'company_faqs'> = {
        company_id: company.id,
        question: input.question,
        answer: input.answer,
        display_order: input.display_order ?? count ?? 0,
        is_active: input.is_active ?? true,
      };
      const { data, error } = await supabase
        .from('company_faqs')
        .insert(faq)
        .select()
        .single();

      if (error) throw error;

      outcome = 'success';
      res.status(201).json({ faq: data });
      return;
    }

    if (req.method === 'PATCH') {
      const parsed = updateCompanyFaqRequestSchema.safeParse(req.body);
      if (!parsed.success) throw new ApiError('Os dados da pergunta são inválidos.', 400);

      const { id, ...input } = parsed.data;
      const updates: TablesUpdate<'company_faqs'> = {
        ...input,
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await supabase
        .from('company_faqs')
        .update(updates)
        .eq('id', id)
        .eq('company_id', company.id)
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new ApiError('Pergunta não encontrada.', 404);

      outcome = 'success';
      res.status(200).json({ faq: data });
      return;
    }

    const parsed = deleteCompanyFaqSchema.safeParse(req.body);
    if (!parsed.success) throw new ApiError('A pergunta informada é inválida.', 400);

    const { data, error } = await supabase
      .from('company_faqs')
      .delete()
      .eq('id', parsed.data.id)
      .eq('company_id', company.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new ApiError('Pergunta não encontrada.', 404);

    outcome = 'success';
    res.status(200).json({ success: true });
  } catch (error) {
    sendApiError(res, error);
  } finally {
    metric('company.faqs.requests', 1, { method, outcome });
    metric('company.faqs.duration_ms', performance.now() - startedAt, { method });
  }
}
