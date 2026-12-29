import { getCompanyForUser } from '../_lib/companyAccess.js';
import {
  ApiError,
  requireAuthenticatedUser,
  sendApiError,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth.js';
import { AsaasClient, getAsaasConfig, requireAsaasConfig } from '../_lib/asaas.js';
import {
  SupabaseBillingStore,
  getServiceSupabase,
  requireServiceSupabase,
} from '../_lib/billingStore.js';
import type { CompanySubscription } from '../_lib/billing.js';

/**
 * GET    /api/billing/subscription  -> estado da assinatura da empresa
 * DELETE /api/billing/subscription  -> cancela a recorrência no Asaas
 *
 * Cancelar não apaga dados nem corta na hora: o premium continua até
 * o fim do período já pago e depois volta para demo (reconciliação).
 */

function publicSubscription(subscription: CompanySubscription | null) {
  if (!subscription) return null;
  return {
    status: subscription.status,
    billingType: subscription.billing_type,
    value: subscription.value,
    currentPeriodEnd: subscription.current_period_end,
    nextDueDate: subscription.next_due_date,
    graceUntil: subscription.grace_until,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    checkoutUrl:
      subscription.status === 'pending' ? subscription.checkout_url : null,
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  try {
    if (req.method !== 'GET' && req.method !== 'DELETE') {
      res.setHeader('Allow', 'GET, DELETE');
      throw new ApiError('Método não permitido.', 405);
    }

    const { supabase, user } = await requireAuthenticatedUser(req);
    const company = await getCompanyForUser(supabase, user);
    if (!company) throw new ApiError('Empresa não encontrada.', 404);

    if (req.method === 'GET') {
      const configured = Boolean(getAsaasConfig() && getServiceSupabase());
      if (!configured) {
        res.status(200).json({
          configured: false,
          planType: company.plan_type,
          subscription: null,
        });
        return;
      }
      const store = new SupabaseBillingStore(requireServiceSupabase());
      const subscription = await store.findByCompany(company.id);
      res.status(200).json({
        configured: true,
        planType: company.plan_type,
        subscription: publicSubscription(subscription),
      });
      return;
    }

    // DELETE: cancelar
    const config = requireAsaasConfig();
    const store = new SupabaseBillingStore(requireServiceSupabase());
    const subscription = await store.findByCompany(company.id);
    if (!subscription || subscription.status === 'canceled') {
      throw new ApiError('Nenhuma assinatura ativa para cancelar.', 404);
    }

    if (subscription.asaas_subscription_id) {
      const asaas = new AsaasClient(config);
      await asaas.deleteSubscription(subscription.asaas_subscription_id);
    }

    const now = new Date();
    const periodEnd = subscription.current_period_end
      ? new Date(subscription.current_period_end)
      : null;
    const stillPaid = periodEnd !== null && periodEnd.getTime() > now.getTime();

    const updated = await store.updateSubscription(subscription.id, {
      status: 'canceled',
      cancel_at_period_end: stillPaid,
      canceled_at: now.toISOString(),
    });
    if (!stillPaid) {
      await store.setCompanyPlan(company.id, 'demo');
    }

    res.status(200).json({
      subscription: publicSubscription(updated),
      message: stillPaid
        ? 'Assinatura cancelada. O plano completo continua até o fim do período já pago.'
        : 'Assinatura cancelada.',
    });
  } catch (error) {
    sendApiError(res, error);
  }
}
