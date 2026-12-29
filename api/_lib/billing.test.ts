import { describe, expect, it } from 'vitest';
import {
  isValidWebhookToken,
  processAsaasEvent,
  reconcileExpiredSubscriptions,
  registerManualPayment,
  ManualPaymentConflict,
  type BillingStore,
  type CompanySubscription,
} from './billing.js';

function makeSubscription(
  overrides: Partial<CompanySubscription> = {},
): CompanySubscription {
  return {
    id: 'sub-local-1',
    company_id: 'company-1',
    status: 'pending',
    billing_type: 'PIX',
    value: 100,
    external_reference: 'noxamag-company-1-ref',
    asaas_customer_id: null,
    asaas_subscription_id: null,
    asaas_payment_link_id: 'link_123',
    checkout_url: 'https://www.asaas.com/c/link_123',
    checkout_expires_at: '2027-01-05T12:00:00.000Z',
    current_period_start: null,
    current_period_end: null,
    next_due_date: null,
    grace_until: null,
    cancel_at_period_end: false,
    canceled_at: null,
    last_payment_id: null,
    last_payment_status: null,
    last_payment_at: null,
    created_at: '2027-01-02T12:00:00.000Z',
    updated_at: '2027-01-02T12:00:00.000Z',
    ...overrides,
  };
}

class FakeStore implements BillingStore {
  subscription: CompanySubscription;
  plan: string = 'demo';
  events = new Set<string>();

  constructor(subscription: CompanySubscription) {
    this.subscription = subscription;
  }

  async recordEvent(input: Parameters<BillingStore['recordEvent']>[0]) {
    if (this.events.has(input.eventId)) return false;
    this.events.add(input.eventId);
    return true;
  }

  async findSubscription(match: Parameters<BillingStore['findSubscription']>[0]) {
    const sub = this.subscription;
    if (
      (match.asaasSubscriptionId && match.asaasSubscriptionId === sub.asaas_subscription_id) ||
      (match.asaasPaymentLinkId && match.asaasPaymentLinkId === sub.asaas_payment_link_id) ||
      (match.asaasCustomerId && match.asaasCustomerId === sub.asaas_customer_id) ||
      (match.externalReference && match.externalReference === sub.external_reference)
    ) {
      return sub;
    }
    return null;
  }

  async updateSubscription(id: string, updates: Partial<CompanySubscription>) {
    expect(id).toBe(this.subscription.id);
    this.subscription = { ...this.subscription, ...updates };
    return this.subscription;
  }

  async setCompanyPlan(_companyId: string, planType: 'premium' | 'demo') {
    this.plan = planType;
  }

  async findByCompany() {
    return this.subscription;
  }

  async createManualSubscription(input: {
    companyId: string;
    value: number;
    externalReference: string;
    periodStart: Date;
    periodEnd: Date;
  }) {
    this.subscription = makeSubscription({
      provider: 'manual',
      status: 'active',
      billing_type: 'UNDEFINED',
      external_reference: input.externalReference,
      current_period_start: input.periodStart.toISOString(),
      current_period_end: input.periodEnd.toISOString(),
    });
    return this.subscription;
  }

  async listLiveSubscriptions() {
    return [this.subscription];
  }
}

const NOW = new Date('2027-01-02T12:00:00.000Z');

describe('token do webhook', () => {
  it('aceita o token exato e rejeita qualquer outro', () => {
    expect(isValidWebhookToken('token-seguro-123', 'token-seguro-123')).toBe(true);
    expect(isValidWebhookToken('token-errado-123', 'token-seguro-123')).toBe(false);
    expect(isValidWebhookToken(undefined, 'token-seguro-123')).toBe(false);
    expect(isValidWebhookToken('', 'token-seguro-123')).toBe(false);
  });
});

describe('processAsaasEvent', () => {
  it('pagamento Pix confirmado libera premium e define o período', async () => {
    const store = new FakeStore(makeSubscription());
    const result = await processAsaasEvent(
      store,
      {
        id: 'evt_1',
        event: 'PAYMENT_RECEIVED',
        payment: {
          id: 'pay_1',
          customer: 'cus_1',
          subscription: 'sub_asaas_1',
          paymentLink: 'link_123',
          value: 100,
          status: 'RECEIVED',
          billingType: 'PIX',
          dueDate: '2027-01-02',
        },
      },
      NOW,
    );

    expect(result.action).toBe('premium liberado');
    expect(store.plan).toBe('premium');
    expect(store.subscription.status).toBe('active');
    expect(store.subscription.asaas_subscription_id).toBe('sub_asaas_1');
    expect(store.subscription.current_period_end).toContain('2027-02-02');
  });

  it('pagamento pelo checkout antigo (trocado cartão->Pix) não libera duplicado', async () => {
    // Registro do checkout de cartão expirado pela troca para Pix.
    const store = new FakeStore(
      makeSubscription({ status: 'expired', billing_type: 'CREDIT_CARD' }),
    );
    const result = await processAsaasEvent(
      store,
      {
        id: 'evt_antigo',
        event: 'PAYMENT_CONFIRMED',
        payment: {
          id: 'pay_antigo',
          subscription: 'sub_asaas_antiga',
          paymentLink: 'link_123',
          value: 100,
          status: 'CONFIRMED',
          billingType: 'CREDIT_CARD',
          dueDate: '2027-01-02',
        },
      },
      NOW,
    );

    expect(result.ignored).toBe('checkout substituído/expirado');
    expect(store.plan).toBe('demo');
    expect(store.subscription.status).toBe('expired');
  });

  it('evento repetido é idempotente e não estende o período', async () => {
    const store = new FakeStore(makeSubscription());
    const event = {
      id: 'evt_1',
      event: 'PAYMENT_CONFIRMED',
      payment: {
        id: 'pay_1',
        subscription: 'sub_asaas_1',
        paymentLink: 'link_123',
        value: 100,
        status: 'CONFIRMED',
        billingType: 'CREDIT_CARD',
        dueDate: '2027-01-02',
      },
    };
    await processAsaasEvent(store, event, NOW);
    const periodEnd = store.subscription.current_period_end;

    const duplicate = await processAsaasEvent(store, event, NOW);
    expect(duplicate.duplicate).toBe(true);
    expect(store.subscription.current_period_end).toBe(periodEnd);

    // RECEIVED da mesma cobrança de cartão também não estende.
    const received = await processAsaasEvent(
      store,
      { ...event, id: 'evt_2', event: 'PAYMENT_RECEIVED' },
      NOW,
    );
    expect(received.action).toBe('pagamento já contabilizado');
    expect(store.subscription.current_period_end).toBe(periodEnd);
  });

  it('valor diferente do plano não libera premium', async () => {
    const store = new FakeStore(makeSubscription());
    const result = await processAsaasEvent(
      store,
      {
        id: 'evt_cheap',
        event: 'PAYMENT_RECEIVED',
        payment: { id: 'pay_x', paymentLink: 'link_123', value: 1, status: 'RECEIVED' },
      },
      NOW,
    );
    expect(result.ignored).toContain('valor');
    expect(store.plan).toBe('demo');
  });

  it('vencido dentro da tolerância mantém premium; depois volta para demo', async () => {
    const store = new FakeStore(
      makeSubscription({
        status: 'active',
        asaas_subscription_id: 'sub_asaas_1',
        current_period_end: '2027-02-02T12:00:00.000Z',
      }),
    );
    store.plan = 'premium';

    const within = await processAsaasEvent(
      store,
      {
        id: 'evt_overdue_1',
        event: 'PAYMENT_OVERDUE',
        payment: {
          id: 'pay_2',
          subscription: 'sub_asaas_1',
          value: 100,
          status: 'OVERDUE',
          dueDate: '2027-02-02',
        },
      },
      new Date('2027-02-03T12:00:00.000Z'),
    );
    expect(within.action).toContain('tolerância');
    expect(store.plan).toBe('premium');
    expect(store.subscription.status).toBe('past_due');

    const downgraded = await reconcileExpiredSubscriptions(
      store,
      new Date('2027-02-10T12:00:00.000Z'),
    );
    expect(downgraded).toBe(1);
    expect(store.plan).toBe('demo');
  });

  it('estorno revoga o premium na hora', async () => {
    const store = new FakeStore(
      makeSubscription({ status: 'active', asaas_subscription_id: 'sub_asaas_1' }),
    );
    store.plan = 'premium';

    const result = await processAsaasEvent(
      store,
      {
        id: 'evt_refund',
        event: 'PAYMENT_REFUNDED',
        payment: { id: 'pay_1', subscription: 'sub_asaas_1', value: 100, status: 'REFUNDED' },
      },
      NOW,
    );
    expect(result.action).toContain('revogado');
    expect(store.plan).toBe('demo');
    expect(store.subscription.status).toBe('refunded');
  });

  it('cancelamento mantém premium até o fim do período pago', async () => {
    const store = new FakeStore(
      makeSubscription({
        status: 'active',
        asaas_subscription_id: 'sub_asaas_1',
        current_period_end: '2027-02-02T12:00:00.000Z',
      }),
    );
    store.plan = 'premium';

    const result = await processAsaasEvent(
      store,
      {
        id: 'evt_deleted',
        event: 'SUBSCRIPTION_DELETED',
        subscription: { id: 'sub_asaas_1', status: 'INACTIVE', value: 100 },
      },
      NOW,
    );
    expect(result.action).toContain('fim do período');
    expect(store.plan).toBe('premium');
    expect(store.subscription.cancel_at_period_end).toBe(true);

    const downgraded = await reconcileExpiredSubscriptions(
      store,
      new Date('2027-02-03T12:00:00.000Z'),
    );
    expect(downgraded).toBe(1);
    expect(store.plan).toBe('demo');
  });

  it('evento de outra assinatura é ignorado sem efeito', async () => {
    const store = new FakeStore(makeSubscription());
    const result = await processAsaasEvent(
      store,
      {
        id: 'evt_other',
        event: 'PAYMENT_RECEIVED',
        payment: { id: 'pay_9', paymentLink: 'link_de_outro', value: 100, status: 'RECEIVED' },
      },
      NOW,
    );
    expect(result.ignored).toContain('não encontrada');
    expect(store.plan).toBe('demo');
  });
});

describe('pagamento manual (dinheiro)', () => {
  it('registra premium por 1 mês e volta a demo após vencimento + tolerância', async () => {
    const store = new FakeStore(makeSubscription({ status: 'expired' }));
    const result = await registerManualPayment(
      store,
      { companyId: 'company-1', registeredBy: 'admin@teste', eventId: 'manual-1' },
      NOW,
    );
    expect(store.plan).toBe('premium');
    expect(store.subscription.provider).toBe('manual');
    expect(result.periodEnd.toISOString()).toContain('2027-02-02');

    // Dentro da tolerância (5 dias) mantém; depois, demo.
    expect(
      await reconcileExpiredSubscriptions(store, new Date('2027-02-05T12:00:00.000Z')),
    ).toBe(0);
    expect(store.plan).toBe('premium');
    expect(
      await reconcileExpiredSubscriptions(store, new Date('2027-02-10T12:00:00.000Z')),
    ).toBe(1);
    expect(store.plan).toBe('demo');
  });

  it('estende 1 mês quando já há período manual vigente', async () => {
    const store = new FakeStore(
      makeSubscription({
        provider: 'manual',
        status: 'active',
        current_period_end: '2027-01-20T12:00:00.000Z',
      }),
    );
    store.plan = 'premium';
    const result = await registerManualPayment(
      store,
      { companyId: 'company-1', registeredBy: 'admin@teste', eventId: 'manual-2' },
      NOW,
    );
    expect(result.extended).toBe(true);
    expect(result.periodEnd.toISOString()).toContain('2027-02-20');
  });

  it('bloqueia duplicado quando há assinatura Asaas ativa', async () => {
    const store = new FakeStore(
      makeSubscription({ provider: 'asaas', status: 'active' }),
    );
    await expect(
      registerManualPayment(
        store,
        { companyId: 'company-1', registeredBy: 'admin@teste', eventId: 'manual-3' },
        NOW,
      ),
    ).rejects.toBeInstanceOf(ManualPaymentConflict);
  });
});
