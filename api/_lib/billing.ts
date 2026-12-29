import { timingSafeEqual } from 'node:crypto';
import { PAST_DUE_GRACE_DAYS, SUBSCRIPTION_VALUE } from './asaas.js';

/**
 * Regras de cobrança do NoxaMag (plano único de R$ 100/mês).
 *
 * Princípio central: somente o webhook autenticado do Asaas libera ou
 * revoga o premium. O front-end nunca altera plan_type, então mexer
 * no navegador (F12) não libera nada.
 */

export type SubscriptionStatus =
  | 'pending'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'refunded'
  | 'inactive'
  | 'expired';

export interface CompanySubscription {
  id: string;
  company_id: string;
  provider?: string;
  status: SubscriptionStatus;
  billing_type: string;
  value: number;
  external_reference: string;
  asaas_customer_id: string | null;
  asaas_subscription_id: string | null;
  asaas_payment_link_id: string | null;
  checkout_url: string | null;
  checkout_expires_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  next_due_date: string | null;
  grace_until: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  last_payment_id: string | null;
  last_payment_status: string | null;
  last_payment_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AsaasWebhookEvent {
  id?: string;
  event?: string;
  dateCreated?: string;
  payment?: {
    id?: string;
    customer?: string;
    subscription?: string | null;
    paymentLink?: string | null;
    value?: number;
    status?: string;
    billingType?: string;
    dueDate?: string;
    paymentDate?: string | null;
    confirmedDate?: string | null;
    externalReference?: string | null;
  };
  subscription?: {
    id?: string;
    customer?: string;
    status?: string;
    value?: number;
    cycle?: string;
    billingType?: string;
    nextDueDate?: string;
    externalReference?: string | null;
    deleted?: boolean;
  };
  checkout?: {
    id?: string;
    status?: string;
    customer?: string | null;
    externalReference?: string | null;
  };
}

/** Acesso ao banco usado pelo processador de webhook (facilita testes). */
export interface BillingStore {
  /** Registra o evento; retorna false se já tinha sido processado. */
  recordEvent(input: {
    provider?: string;
    eventId: string;
    eventType: string;
    companyId: string | null;
    companySubscriptionId: string | null;
    asaasSubscriptionId: string | null;
    asaasPaymentId: string | null;
    summary: Record<string, unknown>;
  }): Promise<boolean>;
  findSubscription(match: {
    asaasSubscriptionId?: string | null;
    asaasPaymentLinkId?: string | null;
    asaasCustomerId?: string | null;
    externalReference?: string | null;
  }): Promise<CompanySubscription | null>;
  updateSubscription(
    id: string,
    updates: Partial<CompanySubscription>,
  ): Promise<CompanySubscription>;
  setCompanyPlan(companyId: string, planType: 'premium' | 'demo'): Promise<void>;
}

export function isValidWebhookToken(
  received: string | string[] | undefined,
  expected: string,
): boolean {
  if (typeof received !== 'string' || !received || !expected) return false;
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  if (receivedBuffer.length !== expectedBuffer.length) return false;
  return timingSafeEqual(receivedBuffer, expectedBuffer);
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00.000Z` : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

const CONFIRMED_EVENTS = new Set(['PAYMENT_CONFIRMED', 'PAYMENT_RECEIVED']);
const REFUND_EVENTS = new Set([
  'PAYMENT_REFUNDED',
  'PAYMENT_PARTIALLY_REFUNDED',
  'PAYMENT_CHARGEBACK_REQUESTED',
  'PAYMENT_CHARGEBACK_DISPUTE',
]);

export interface ProcessResult {
  handled: boolean;
  duplicate?: boolean;
  ignored?: string;
  subscriptionId?: string;
  companyId?: string;
  action?: string;
}

/**
 * Processa um evento do webhook do Asaas de forma idempotente.
 * Eventos desconhecidos ou de assinaturas que não são nossas são
 * registrados e ignorados (resposta 200 para o Asaas não reenviar).
 */
export async function processAsaasEvent(
  store: BillingStore,
  event: AsaasWebhookEvent,
  now: Date = new Date(),
): Promise<ProcessResult> {
  const eventType = event.event ?? '';
  const eventId = event.id ?? '';
  if (!eventType || !eventId) {
    return { handled: false, ignored: 'evento sem id/tipo' };
  }

  const payment = event.payment;
  const subscription = event.subscription;

  const local = await store.findSubscription({
    asaasSubscriptionId: payment?.subscription ?? subscription?.id ?? null,
    asaasPaymentLinkId: payment?.paymentLink ?? null,
    asaasCustomerId: payment?.customer ?? subscription?.customer ?? event.checkout?.customer ?? null,
    externalReference:
      payment?.externalReference ??
      subscription?.externalReference ??
      event.checkout?.externalReference ??
      null,
  });

  const recorded = await store.recordEvent({
    eventId,
    eventType,
    companyId: local?.company_id ?? null,
    companySubscriptionId: local?.id ?? null,
    asaasSubscriptionId: payment?.subscription ?? subscription?.id ?? null,
    asaasPaymentId: payment?.id ?? null,
    summary: {
      paymentStatus: payment?.status ?? null,
      paymentValue: payment?.value ?? null,
      billingType: payment?.billingType ?? subscription?.billingType ?? null,
      subscriptionStatus: subscription?.status ?? null,
    },
  });
  if (!recorded) return { handled: true, duplicate: true };

  if (!local) {
    return { handled: true, ignored: 'assinatura não encontrada para este evento' };
  }

  const base: ProcessResult = {
    handled: true,
    subscriptionId: local.id,
    companyId: local.company_id,
  };

  // Vínculos aprendidos com o evento (cliente/assinatura criados no Asaas).
  const learned: Partial<CompanySubscription> = {};
  const customerId = payment?.customer ?? subscription?.customer ?? event.checkout?.customer;
  if (customerId && !local.asaas_customer_id) learned.asaas_customer_id = customerId;
  const asaasSubscriptionId = payment?.subscription ?? subscription?.id;
  if (asaasSubscriptionId && !local.asaas_subscription_id) {
    learned.asaas_subscription_id = asaasSubscriptionId;
  }
  if (payment?.billingType && local.billing_type === 'UNDEFINED') {
    learned.billing_type = payment.billingType;
  }

  if (CONFIRMED_EVENTS.has(eventType) && payment) {
    // Checkout substituído (troca de forma de pagamento expira o
    // registro antigo e remove o link no Asaas): pagamento que ainda
    // chegue por ele não libera nem duplica a assinatura vigente.
    if (local.status === 'expired' || local.status === 'inactive') {
      return { ...base, ignored: 'checkout substituído/expirado' };
    }
    // Anti-fraude: só libera com o valor exato do plano.
    if (typeof payment.value !== 'number' || Math.abs(payment.value - SUBSCRIPTION_VALUE) > 0.001) {
      return { ...base, ignored: 'valor do pagamento diferente do plano' };
    }
    // CONFIRMED e RECEIVED chegam para a mesma cobrança (cartão):
    // a segunda confirmação não estende o período de novo.
    if (payment.id && local.last_payment_id === payment.id && local.status === 'active') {
      if (Object.keys(learned).length > 0) {
        await store.updateSubscription(local.id, learned);
      }
      return { ...base, action: 'pagamento já contabilizado' };
    }

    const periodStart =
      parseDate(payment.dueDate) ??
      parseDate(payment.confirmedDate) ??
      parseDate(payment.paymentDate) ??
      now;
    const periodEnd = addMonths(periodStart, 1);

    await store.updateSubscription(local.id, {
      ...learned,
      status: 'active',
      current_period_start: periodStart.toISOString(),
      current_period_end: periodEnd.toISOString(),
      next_due_date: periodEnd.toISOString().slice(0, 10),
      grace_until: null,
      cancel_at_period_end: false,
      last_payment_id: payment.id ?? local.last_payment_id,
      last_payment_status: payment.status ?? eventType,
      last_payment_at: now.toISOString(),
    });
    await store.setCompanyPlan(local.company_id, 'premium');
    return { ...base, action: 'premium liberado' };
  }

  if (eventType === 'PAYMENT_OVERDUE' && payment) {
    const dueDate = parseDate(payment.dueDate) ?? now;
    const graceUntil = addDays(dueDate, PAST_DUE_GRACE_DAYS);
    const withinGrace = now.getTime() <= graceUntil.getTime();

    await store.updateSubscription(local.id, {
      ...learned,
      status: 'past_due',
      grace_until: graceUntil.toISOString(),
      next_due_date: payment.dueDate ?? local.next_due_date,
      last_payment_id: payment.id ?? local.last_payment_id,
      last_payment_status: payment.status ?? 'OVERDUE',
    });
    if (!withinGrace) {
      await store.setCompanyPlan(local.company_id, 'demo');
      return { ...base, action: 'tolerância vencida, voltou para demo' };
    }
    return { ...base, action: 'inadimplente dentro da tolerância' };
  }

  if (REFUND_EVENTS.has(eventType)) {
    await store.updateSubscription(local.id, {
      ...learned,
      status: 'refunded',
      cancel_at_period_end: false,
      last_payment_id: payment?.id ?? local.last_payment_id,
      last_payment_status: payment?.status ?? eventType,
    });
    await store.setCompanyPlan(local.company_id, 'demo');
    return { ...base, action: 'estorno/chargeback, premium revogado' };
  }

  if (eventType === 'SUBSCRIPTION_DELETED' || eventType === 'SUBSCRIPTION_INACTIVATED') {
    const periodEnd = parseDate(local.current_period_end);
    const stillPaid = periodEnd !== null && periodEnd.getTime() > now.getTime();
    await store.updateSubscription(local.id, {
      ...learned,
      status: 'canceled',
      cancel_at_period_end: stillPaid,
      canceled_at: now.toISOString(),
    });
    if (!stillPaid) {
      await store.setCompanyPlan(local.company_id, 'demo');
      return { ...base, action: 'assinatura encerrada, voltou para demo' };
    }
    return { ...base, action: 'cancelada, premium até o fim do período pago' };
  }

  if (
    eventType === 'SUBSCRIPTION_CREATED' ||
    eventType === 'SUBSCRIPTION_UPDATED' ||
    eventType === 'PAYMENT_CREATED'
  ) {
    const updates: Partial<CompanySubscription> = { ...learned };
    if (subscription?.nextDueDate) updates.next_due_date = subscription.nextDueDate;
    if (Object.keys(updates).length > 0) {
      await store.updateSubscription(local.id, updates);
    }
    return { ...base, action: 'vínculos atualizados' };
  }

  if (Object.keys(learned).length > 0) {
    await store.updateSubscription(local.id, learned);
  }
  return { ...base, ignored: `evento ${eventType} sem ação` };
}

/**
 * Reconciliação periódica (cron diário): encerra premium de quem
 * cancelou e o período pago acabou, ou de quem passou da tolerância
 * de inadimplência. Retorna quantas empresas voltaram para demo.
 */
export async function reconcileExpiredSubscriptions(
  store: BillingStore & {
    listLiveSubscriptions(): Promise<CompanySubscription[]>;
  },
  now: Date = new Date(),
): Promise<number> {
  const subscriptions = await store.listLiveSubscriptions();
  let downgraded = 0;

  for (const subscription of subscriptions) {
    const periodEnd = parseDate(subscription.current_period_end);
    const graceUntil = parseDate(subscription.grace_until);

    const canceledAndExpired =
      subscription.status === 'canceled' &&
      subscription.cancel_at_period_end &&
      periodEnd !== null &&
      periodEnd.getTime() <= now.getTime();
    const pastDueBeyondGrace =
      subscription.status === 'past_due' &&
      graceUntil !== null &&
      graceUntil.getTime() < now.getTime();
    // Pagamento manual (dinheiro) não gera evento de vencimento:
    // após o período pago + tolerância, volta para demo igual ao Asaas.
    const manualExpired =
      subscription.provider === 'manual' &&
      subscription.status === 'active' &&
      periodEnd !== null &&
      addDays(periodEnd, PAST_DUE_GRACE_DAYS).getTime() < now.getTime();

    if (canceledAndExpired || pastDueBeyondGrace || manualExpired) {
      await store.updateSubscription(subscription.id, {
        status: canceledAndExpired ? 'canceled' : 'inactive',
        cancel_at_period_end: false,
      });
      await store.setCompanyPlan(subscription.company_id, 'demo');
      downgraded += 1;
    }
  }

  return downgraded;
}

/** Loja mínima para registrar pagamento manual (facilita testes). */
export interface ManualPaymentStore extends BillingStore {
  findByCompany(companyId: string): Promise<CompanySubscription | null>;
  createManualSubscription(input: {
    companyId: string;
    value: number;
    externalReference: string;
    periodStart: Date;
    periodEnd: Date;
  }): Promise<CompanySubscription>;
}

export class ManualPaymentConflict extends Error {}

/**
 * Registra pagamento manual (dinheiro na hora) feito pelo admin:
 * premium por 1 mês a partir de hoje, ou estende 1 mês se já houver
 * período manual vigente. Assinatura Asaas ativa/vencida bloqueia
 * (sem cobrança duplicada); checkout pendente é expirado.
 */
export async function registerManualPayment(
  store: ManualPaymentStore,
  input: { companyId: string; registeredBy: string; eventId: string },
  now: Date = new Date(),
): Promise<{ subscription: CompanySubscription; periodEnd: Date; extended: boolean }> {
  const existing = await store.findByCompany(input.companyId);

  if (
    existing &&
    existing.provider !== 'manual' &&
    (existing.status === 'active' || existing.status === 'past_due')
  ) {
    throw new ManualPaymentConflict(
      'Esta empresa já tem assinatura ativa no Asaas. Não registre pagamento manual duplicado.',
    );
  }

  let subscription: CompanySubscription;
  let periodEnd: Date;
  let extended = false;

  if (existing?.provider === 'manual' && existing.status === 'active') {
    const currentEnd = parseDate(existing.current_period_end);
    const base = currentEnd && currentEnd.getTime() > now.getTime() ? currentEnd : now;
    periodEnd = addMonths(base, 1);
    extended = base !== now;
    subscription = await store.updateSubscription(existing.id, {
      status: 'active',
      current_period_start: existing.current_period_start ?? now.toISOString(),
      current_period_end: periodEnd.toISOString(),
      next_due_date: periodEnd.toISOString().slice(0, 10),
      grace_until: null,
      cancel_at_period_end: false,
      last_payment_status: 'MANUAL',
      last_payment_at: now.toISOString(),
    });
  } else {
    if (existing?.status === 'pending') {
      await store.updateSubscription(existing.id, { status: 'expired' });
    }
    periodEnd = addMonths(now, 1);
    subscription = await store.createManualSubscription({
      companyId: input.companyId,
      value: SUBSCRIPTION_VALUE,
      externalReference: `manual-${input.companyId}-${input.eventId}`,
      periodStart: now,
      periodEnd,
    });
  }

  await store.recordEvent({
    provider: 'manual',
    eventId: input.eventId,
    eventType: 'MANUAL_PAYMENT',
    companyId: input.companyId,
    companySubscriptionId: subscription.id,
    asaasSubscriptionId: null,
    asaasPaymentId: null,
    summary: {
      provider: 'manual',
      value: SUBSCRIPTION_VALUE,
      registeredBy: input.registeredBy,
      periodEnd: periodEnd.toISOString(),
      extended,
    },
  });
  await store.setCompanyPlan(input.companyId, 'premium');
  return { subscription, periodEnd, extended };
}
