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
  it('link Pix usa UNDEFINED (link não aceita PIX) com dueDateLimitDays', async () => {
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
    });

    expect(link.url).toContain('asaas.com');
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api-sandbox.asaas.com/v3/paymentLinks');
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      value: 100,
      billingType: 'UNDEFINED',
      dueDateLimitDays: 3,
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
    });

    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(body.billingType).toBe('CREDIT_CARD');
    // dueDateLimitDays/endDate no cartão faziam o Asaas recusar com 400.
    expect(body).not.toHaveProperty('dueDateLimitDays');
    expect(body).not.toHaveProperty('endDate');
  });

  it('troca de forma de pagamento remove o link antigo no Asaas', async () => {
    const fetchImpl = vi.fn(async () => Response.json({ deleted: true }));
    const client = new AsaasClient(
      {
        apiKey: 'chave-teste',
        webhookToken: 'token-teste',
        environment: 'sandbox',
        baseUrl: 'https://api-sandbox.asaas.com/v3',
      },
      fetchImpl as typeof fetch,
    );

    await client.deletePaymentLink('link_cartao_antigo');

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(
      'https://api-sandbox.asaas.com/v3/paymentLinks/link_cartao_antigo',
    );
    expect(init.method).toBe('DELETE');
  });

  it('erro do Asaas registra status e code/description, sem a chave', async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json(
        { errors: [{ code: 'invalid_billingType', description: 'Forma inválida' }] },
        { status: 400 },
      ),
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
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(
      client.createRecurringPaymentLink({
        companyName: 'Empresa Teste',
        method: 'card',
        externalReference: 'ref',
        successUrl: 'https://www.noxamag.com/painel',
      }),
    ).rejects.toThrow('Não foi possível falar com o provedor');

    const logged = errorSpy.mock.calls.flat().join(' ');
    expect(logged).toContain('400');
    expect(logged).toContain('invalid_billingType');
    expect(logged).not.toContain('chave-teste');
    errorSpy.mockRestore();
  });
});
