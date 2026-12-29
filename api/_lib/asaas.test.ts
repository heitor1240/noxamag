import { describe, expect, it, vi } from 'vitest';
import { AsaasClient, getAsaasConfig, requireAsaasConfig } from './asaas.js';

describe('configuração do Asaas', () => {
  it('sem variáveis, pagamentos ficam não configurados', () => {
    expect(getAsaasConfig({} as NodeJS.ProcessEnv)).toBeNull();
    expect(() => requireAsaasConfig({} as NodeJS.ProcessEnv)).toThrow(
      'Pagamentos ainda não configurados',
    );
  });

  it('sandbox é o padrão e produção exige ASAAS_ENV=production', () => {
    const base = { ASAAS_API_KEY: 'chave', ASAAS_WEBHOOK_TOKEN: 'token' };
    expect(getAsaasConfig(base as NodeJS.ProcessEnv)?.baseUrl).toBe(
      'https://api-sandbox.asaas.com/v3',
    );
    expect(
      getAsaasConfig({ ...base, ASAAS_ENV: 'production' } as NodeJS.ProcessEnv)?.baseUrl,
    ).toBe('https://api.asaas.com/v3');
  });
});

describe('criação do link recorrente', () => {
  it('cria link Pix mensal de R$ 100 com uso único e preço do servidor', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ id: 'link_1', url: 'https://www.asaas.com/c/link_1' }),
    );
    const client = new AsaasClient(
      {
        apiKey: 'chave-teste',
        webhookToken: 'token-teste',
        environment: 'sandbox',
        baseUrl: 'https://api-sandbox.asaas.com/v3',
      },
      fetchImpl as typeof fetch,
    );

    const link = await client.createRecurringPaymentLink({
      companyName: 'Empresa Teste',
      method: 'pix',
      externalReference: 'noxamag-company-1-ref',
      successUrl: 'https://www.noxamag.com/painel?assinatura=retorno',
      expiresAt: new Date('2027-01-05T12:00:00.000Z'),
    });

    expect(link.url).toContain('asaas.com');
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api-sandbox.asaas.com/v3/paymentLinks');
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      value: 100,
      billingType: 'PIX',
      chargeType: 'RECURRENT',
      subscriptionCycle: 'MONTHLY',
      limit: 1,
      externalReference: 'noxamag-company-1-ref',
    });
    // Nenhum dado de cartão sai daqui.
    expect(JSON.stringify(body)).not.toMatch(/creditCard|cardNumber|cvv/i);
    expect((init.headers as Record<string, string>).access_token).toBe('chave-teste');
  });

  it('cartão usa billingType CREDIT_CARD na página hospedada', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ id: 'link_2', url: 'https://www.asaas.com/c/link_2' }),
    );
    const client = new AsaasClient(
      {
        apiKey: 'chave-teste',
        webhookToken: 'token-teste',
        environment: 'sandbox',
        baseUrl: 'https://api-sandbox.asaas.com/v3',
      },
      fetchImpl as typeof fetch,
    );

    await client.createRecurringPaymentLink({
      companyName: 'Empresa Teste',
      method: 'card',
      externalReference: 'ref',
      successUrl: 'https://www.noxamag.com/painel',
      expiresAt: new Date('2027-01-05T12:00:00.000Z'),
    });

    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body)).billingType).toBe('CREDIT_CARD');
  });
});
