import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ApiError } from './auth.js';
import type { BillingStore, CompanySubscription } from './billing.js';

/**
 * Acesso privilegiado ao banco para cobrança (checkout e webhook).
 *
 * Usa a chave service_role somente no servidor: ela ignora RLS, por
 * isso nunca pode ir para o front-end, para o Git ou para logs.
 * Sem a variável configurada, as rotas de cobrança respondem
 * "pagamentos não configurados" e o restante do site segue normal.
 */
export function getServiceSupabase(
  env: NodeJS.ProcessEnv = process.env,
): SupabaseClient | null {
  const url = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) return null;

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function requireServiceSupabase(
  env: NodeJS.ProcessEnv = process.env,
): SupabaseClient {
  const supabase = getServiceSupabase(env);
  if (!supabase) {
    throw new ApiError(
      'Pagamentos ainda não configurados. Fale com a gente no WhatsApp para assinar.',
      503,
    );
  }
  return supabase;
}

const SUBSCRIPTION_COLUMNS =
  'id, company_id, provider, status, billing_type, value, external_reference, asaas_customer_id, asaas_subscription_id, asaas_payment_link_id, checkout_url, checkout_expires_at, current_period_start, current_period_end, next_due_date, grace_until, cancel_at_period_end, canceled_at, last_payment_id, last_payment_status, last_payment_at, created_at, updated_at';

function normalizeSubscription(row: Record<string, unknown>): CompanySubscription {
  return {
    ...(row as unknown as CompanySubscription),
    value: Number(row.value ?? 0),
  };
}

export class SupabaseBillingStore implements BillingStore {
  constructor(private readonly supabase: SupabaseClient) {}

  async recordEvent(input: Parameters<BillingStore['recordEvent']>[0]): Promise<boolean> {
    const { error } = await this.supabase.from('payment_events').insert({
      provider: input.provider ?? 'asaas',
      event_id: input.eventId,
      event_type: input.eventType,
      company_id: input.companyId,
      company_subscription_id: input.companySubscriptionId,
      asaas_subscription_id: input.asaasSubscriptionId,
      asaas_payment_id: input.asaasPaymentId,
      summary: input.summary,
    });

    if (error) {
      // 23505 = unique_violation: evento repetido (entrega at-least-once).
      if ((error as { code?: string }).code === '23505') return false;
      throw error;
    }
    return true;
  }

  async findSubscription(
    match: Parameters<BillingStore['findSubscription']>[0],
  ): Promise<CompanySubscription | null> {
    const lookups: Array<[string, string]> = [];
    if (match.asaasSubscriptionId) lookups.push(['asaas_subscription_id', match.asaasSubscriptionId]);
    if (match.asaasPaymentLinkId) lookups.push(['asaas_payment_link_id', match.asaasPaymentLinkId]);
    if (match.externalReference) lookups.push(['external_reference', match.externalReference]);
    if (match.asaasCustomerId) lookups.push(['asaas_customer_id', match.asaasCustomerId]);

    for (const [column, value] of lookups) {
      const { data, error } = await this.supabase
        .from('company_subscriptions')
        .select(SUBSCRIPTION_COLUMNS)
        .eq(column, value)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (data) return normalizeSubscription(data as Record<string, unknown>);
    }
    return null;
  }

  async findByCompany(companyId: string): Promise<CompanySubscription | null> {
    const { data, error } = await this.supabase
      .from('company_subscriptions')
      .select(SUBSCRIPTION_COLUMNS)
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data ? normalizeSubscription(data as Record<string, unknown>) : null;
  }

  async createSubscription(input: {
    companyId: string;
    billingType: 'PIX' | 'CREDIT_CARD';
    value: number;
    externalReference: string;
  }): Promise<CompanySubscription> {
    const { data, error } = await this.supabase
      .from('company_subscriptions')
      .insert({
        company_id: input.companyId,
        status: 'pending',
        billing_type: input.billingType,
        value: input.value,
        external_reference: input.externalReference,
      })
      .select(SUBSCRIPTION_COLUMNS)
      .single();
    if (error) throw error;
    return normalizeSubscription(data as Record<string, unknown>);
  }

  async updateSubscription(
    id: string,
    updates: Partial<CompanySubscription>,
  ): Promise<CompanySubscription> {
    const { data, error } = await this.supabase
      .from('company_subscriptions')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select(SUBSCRIPTION_COLUMNS)
      .single();
    if (error) throw error;
    return normalizeSubscription(data as Record<string, unknown>);
  }

  async setCompanyPlan(companyId: string, planType: 'premium' | 'demo'): Promise<void> {
    const { error } = await this.supabase
      .from('companies')
      .update({ plan_type: planType })
      .eq('id', companyId);
    if (error) throw error;
  }

  async listLiveSubscriptions(): Promise<CompanySubscription[]> {
    const { data, error } = await this.supabase
      .from('company_subscriptions')
      .select(SUBSCRIPTION_COLUMNS)
      .in('status', ['active', 'past_due', 'canceled']);
    if (error) throw error;
    return (data ?? []).map((row) => normalizeSubscription(row as Record<string, unknown>));
  }
}

