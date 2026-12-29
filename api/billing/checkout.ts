import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { getCompanyForUser } from '../_lib/companyAccess.js';
import {
  ApiError,
  requireAuthenticatedUser,
  sendApiError,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth.js';
import {
  AsaasClient,
  SUBSCRIPTION_VALUE,
  requireAsaasConfig,
  type BillingMethod,
} from '../_lib/asaas.js';
import { SupabaseBillingStore, requireServiceSupabase } from '../_lib/billingStore.js';
import { addDays } from '../_lib/billing.js';

/**
 * POST /api/billing/checkout { method: 'pix' | 'card' }
 *
 * Cria (ou reaproveita) o link hospedado do Asaas para a empresa do
 * usuário logado assinar por R$ 100/mês. O preço é fixo no servidor;
 * o cliente nunca informa valor, plano ou empresa. O premium só é
 * liberado depois, pelo webhook de pagamento confirmado.
 */

const checkoutSchema = z
  .object({
    method: z.enum(['pix', 'card']),
  })
  .strict();

const SITE_URL = process.env.SITE_URL?.replace(/\/$/, '') || 'https://www.noxamag.com';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      throw new ApiError('Método não permitido.', 405);
    }

    const config = requireAsaasConfig();
    const serviceSupabase = requireServiceSupabase();

    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError('Informe a forma de pagamento: Pix ou cartão.', 400);
    }
    const method: BillingMethod = parsed.data.method;

    const { supabase, user } = await requireAuthenticatedUser(req);
    const company = await getCompanyForUser(supabase, user);
    if (!company) {
      throw new ApiError('Cadastre sua empresa antes de assinar.', 404);
    }

    const store = new SupabaseBillingStore(serviceSupabase);
    const existing = await store.findByCompany(company.id);

    if (existing?.status === 'active') {
      throw new ApiError('Sua empresa já tem uma assinatura ativa.', 409);
    }
    if (company.plan_type !== 'demo' && !existing) {
      // Premium manual (clientes atuais): não criar cobrança por cima.
      throw new ApiError('Sua empresa já está no plano completo.', 409);
    }

    const now = new Date();
    if (
      existing?.status === 'pending' &&
      existing.checkout_url &&
      existing.checkout_expires_at &&
      new Date(existing.checkout_expires_at).getTime() > now.getTime() &&
      existing.billing_type === (method === 'pix' ? 'PIX' : 'CREDIT_CARD')
    ) {
      res.status(200).json({ checkoutUrl: existing.checkout_url, reused: true });
      return;
    }

    // Checkout pendente expirado ou de outra forma de pagamento:
    // encerra o registro local antes de criar um novo (índice único
    // de assinatura viva por empresa).
    if (existing && (existing.status === 'pending' || existing.status === 'past_due')) {
      if (existing.status === 'past_due') {
        throw new ApiError(
          'Existe uma cobrança vencida desta assinatura. Regularize pelo link enviado pelo Asaas ou fale com a gente no WhatsApp.',
          409,
        );
      }
      // Troca de forma de pagamento (ex.: cartão -> Pix): remove o
      // link antigo no Asaas para ele não gerar uma segunda assinatura
      // se o pagador voltar a ele. Melhor esforço: se a remoção
      // falhar, o registro local expirado e a idempotência do webhook
      // (event_id + valor exato + last_payment_id) impedem liberação
      // duplicada do premium.
      if (existing.asaas_payment_link_id) {
        try {
          await new AsaasClient(config).deletePaymentLink(existing.asaas_payment_link_id);
        } catch {
          console.error('Não foi possível remover o link de pagamento antigo no Asaas.');
        }
      }
      await store.updateSubscription(existing.id, { status: 'expired' });
    }

    const externalReference = `noxamag-${company.id}-${randomUUID()}`;
    const subscription = await store.createSubscription({
      companyId: company.id,
      billingType: method === 'pix' ? 'PIX' : 'CREDIT_CARD',
      value: SUBSCRIPTION_VALUE,
      externalReference,
    });

    const expiresAt = addDays(now, 3);
    const asaas = new AsaasClient(config);
    const link = await asaas.createRecurringPaymentLink({
      companyName: company.title,
      method,
      externalReference,
      successUrl: `${SITE_URL}/painel?assinatura=retorno`,
    });

    await store.updateSubscription(subscription.id, {
      asaas_payment_link_id: link.id,
      checkout_url: link.url,
      checkout_expires_at: expiresAt.toISOString(),
    });

    res.status(201).json({ checkoutUrl: link.url, reused: false });
  } catch (error) {
    sendApiError(res, error);
  }
}
