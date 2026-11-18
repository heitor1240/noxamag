import { metric } from '@vercel/functions';
import type { TablesInsert, TablesUpdate } from '../../../src/integrations/supabase/types.js';
import {
  ApiError,
  requireAuthenticatedUser,
  sendApiError,
  type ApiRequest,
  type ApiResponse,
} from '../../_lib/auth.js';
import {
  createCompanyProductSchema,
  deleteCompanyProductSchema,
  updateCompanyProductRequestSchema,
} from '../../_lib/productSchemas.js';

const PAGE_SIZE = 500;
const PAID_PLANS = ['premium', 'pro', 'enterprise'];
const ALLOWED_METHODS = ['GET', 'POST', 'PATCH', 'DELETE'];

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
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .select('id, plan_type')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (companyError) throw companyError;
    if (!company) throw new ApiError('Empresa não encontrada.', 404);
    if (!PAID_PLANS.includes(company.plan_type)) {
      throw new ApiError('O catálogo de produtos está disponível nos planos Premium.', 403);
    }

    if (req.method === 'GET') {
      const offsetValue = new URL(req.url || '/', 'http://localhost').searchParams.get('offset');
      const offset = offsetValue === null ? 0 : Number(offsetValue);
      if (!Number.isSafeInteger(offset) || offset < 0) {
        throw new ApiError('A página solicitada é inválida.', 400);
      }

      const { data, error } = await supabase
        .from('company_products')
        .select('*')
        .eq('company_id', company.id)
        .order('created_at', { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1);

      if (error) throw error;

      outcome = 'success';
      res.status(200).json({
        products: data || [],
        nextOffset: data?.length === PAGE_SIZE ? offset + PAGE_SIZE : null,
      });
      return;
    }

    if (req.method === 'POST') {
      const parsed = createCompanyProductSchema.safeParse(req.body);
      if (!parsed.success) throw new ApiError('Os dados do produto são inválidos.', 400);

      const input = parsed.data;
      const product: TablesInsert<'company_products'> = {
        company_id: company.id,
        name: input.name,
        description: input.description ?? '',
        price: input.price ?? null,
        image_url: input.image_url ?? null,
        is_active: input.is_active ?? true,
      };
      const { data, error } = await supabase
        .from('company_products')
        .insert(product)
        .select()
        .single();

      if (error) throw error;

      outcome = 'success';
      res.status(201).json({ product: data });
      return;
    }

    if (req.method === 'PATCH') {
      const parsed = updateCompanyProductRequestSchema.safeParse(req.body);
      if (!parsed.success) throw new ApiError('Os dados do produto são inválidos.', 400);

      const { id, ...input } = parsed.data;
      const updates: TablesUpdate<'company_products'> = {
        ...input,
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await supabase
        .from('company_products')
        .update(updates)
        .eq('id', id)
        .eq('company_id', company.id)
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new ApiError('Produto não encontrado.', 404);

      outcome = 'success';
      res.status(200).json({ product: data });
      return;
    }

    const parsed = deleteCompanyProductSchema.safeParse(req.body);
    if (!parsed.success) throw new ApiError('O produto informado é inválido.', 400);

    const { data, error } = await supabase
      .from('company_products')
      .delete()
      .eq('id', parsed.data.id)
      .eq('company_id', company.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new ApiError('Produto não encontrado.', 404);

    outcome = 'success';
    res.status(200).json({ success: true });
  } catch (error) {
    sendApiError(res, error);
  } finally {
    metric('company.products.requests', 1, { method, outcome });
    metric('company.products.duration_ms', performance.now() - startedAt, { method });
  }
}
