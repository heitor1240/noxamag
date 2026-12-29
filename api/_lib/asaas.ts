import { ApiError } from './auth.js';

/**
 * Cliente mínimo da API v3 do Asaas, usado somente no servidor.
 *
 * Segurança:
 * - A chave fica em variável de ambiente (ASAAS_API_KEY) e nunca vai
 *   para o front-end, para o banco ou para logs.
 * - Nenhum dado de cartão passa por aqui: o pagador informa Pix ou
 *   cartão na página hospedada do Asaas (Link de Pagamento recorrente).
 * - Sem as variáveis configuradas, as rotas de cobrança respondem
 *   "pagamentos não configurados" sem quebrar o restante do site.
 *
 * Documentação oficial:
 * - Autenticação e URLs por ambiente: https://docs.asaas.com/docs/authentication-2
 * - Link de Pagamento recorrente: https://docs.asaas.com/docs/criando-um-link-de-pagamentos
 * - Assinaturas: https://docs.asaas.com/docs/criando-uma-assinatura
 * - Webhooks: https://docs.asaas.com/docs/criar-novo-webhook-pela-api
 */

export const SUBSCRIPTION_VALUE = 100;
export const SUBSCRIPTION_CYCLE = 'MONTHLY';
/** Dias de tolerância após o vencimento antes de voltar para demo. */
export const PAST_DUE_GRACE_DAYS = 5;

export type BillingMethod = 'pix' | 'card';

export interface AsaasConfig {
  apiKey: string;
  webhookToken: string;
  environment: 'sandbox' | 'production';
  baseUrl: string;
}

export function getAsaasConfig(env: NodeJS.ProcessEnv = process.env): AsaasConfig | null {
  const apiKey = env.ASAAS_API_KEY?.trim();
  const webhookToken = env.ASAAS_WEBHOOK_TOKEN?.trim();
  if (!apiKey || !webhookToken) return null;

  const environment = env.ASAAS_ENV?.trim().toLowerCase() === 'production'
    ? 'production'
    : 'sandbox';

  return {
    apiKey,
    webhookToken,
    environment,
    baseUrl:
      environment === 'production'
        ? 'https://api.asaas.com/v3'
        : 'https://api-sandbox.asaas.com/v3',
  };
}

export function requireAsaasConfig(env: NodeJS.ProcessEnv = process.env): AsaasConfig {
  const config = getAsaasConfig(env);
  if (!config) {
    throw new ApiError(
      'Pagamentos ainda não configurados. Fale com a gente no WhatsApp para assinar.',
      503,
    );
  }
  return config;
}

export interface AsaasPaymentLink {
  id: string;
  url: string;
  active?: boolean;
}

type FetchLike = typeof fetch;

export class AsaasClient {
  constructor(
    private readonly config: AsaasConfig,
    private readonly fetchImpl: FetchLike = fetch,
  ) {}

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await this.fetchImpl(`${this.config.baseUrl}${path}`, {
      ...init,
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'User-Agent': 'NoxaMag/1.0.0',
        access_token: this.config.apiKey,
        ...(init.headers ?? {}),
      },
    });

    if (!response.ok) {
      // Diagnóstico sem vazar dados: só status + code/description do
      // array `errors` do Asaas (nunca headers, chave ou dados do pagador).
      let detail = '';
      try {
        const payload = (await response.json()) as {
          errors?: Array<{ code?: string; description?: string }>;
        };
        detail = (payload.errors ?? [])
          .map((error) => [error.code, error.description].filter(Boolean).join(': '))
          .filter(Boolean)
          .join(' | ');
      } catch {
        detail = '';
      }
      console.error(
        `Asaas API request failed: ${init.method ?? 'GET'} ${path} -> ${response.status}${detail ? ` (${detail})` : ''}`,
      );
      throw new ApiError(
        'Não foi possível falar com o provedor de pagamento agora. Tente novamente em instantes.',
        502,
      );
    }

    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  /**
   * Cria um Link de Pagamento recorrente de uso único (limit: 1) para
   * a empresa. O pagador preenche os próprios dados na página hospedada
   * do Asaas; a assinatura mensal é criada pelo Asaas e confirmada
   * depois pelo webhook.
   *
   * Formas de pagamento (doc oficial de Link de Pagamento): o
   * billingType do link aceita BOLETO, CREDIT_CARD ou UNDEFINED — não
   * existe PIX no link. Por isso:
   * - cartão: CREDIT_CARD (débito automático mensal);
   * - Pix: UNDEFINED, em que o pagador escolhe a forma na página
   *   hospedada (Pix, boleto ou cartão) e paga cada cobrança mensal
   *   gerada pela assinatura. Não é Pix Automático (indisponível na
   *   conta); é a assinatura comum com cobrança Pix a cada ciclo.
   * dueDateLimitDays só vai no UNDEFINED, porque a doc exige o campo
   * sempre que o link permite boleto; no cartão ele é recusado (400).
   */
  async createRecurringPaymentLink(input: {
    companyName: string;
    method: BillingMethod;
    externalReference: string;
    successUrl: string;
  }): Promise<AsaasPaymentLink> {
    const link = await this.request<AsaasPaymentLink>('/paymentLinks', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Assinatura NoxaMag',
        description: `Assinatura mensal do NoxaMag para ${input.companyName} — R$ 100/mês, cancele quando quiser.`,
        value: SUBSCRIPTION_VALUE,
        billingType: input.method === 'pix' ? 'UNDEFINED' : 'CREDIT_CARD',
        chargeType: 'RECURRENT',
        subscriptionCycle: SUBSCRIPTION_CYCLE,
        ...(input.method === 'pix' ? { dueDateLimitDays: 3 } : {}),
        limit: 1,
        externalReference: input.externalReference,
        notificationEnabled: true,
        callback: { successUrl: input.successUrl, autoRedirect: true },
      }),
    });

    if (!link?.id || !link?.url) {
      throw new ApiError('O provedor de pagamento não retornou o link de assinatura.', 502);
    }
    return link;
  }

  /**
   * Remove um Link de Pagamento pendente (troca de forma de pagamento):
   * impede novos pagamentos pelo link antigo, evitando assinatura
   * duplicada se o pagador voltar a ele. Doc: DELETE /paymentLinks/{id}.
   */
  async deletePaymentLink(paymentLinkId: string): Promise<void> {
    await this.request(`/paymentLinks/${encodeURIComponent(paymentLinkId)}`, {
      method: 'DELETE',
    });
  }

  /** Cancela a recorrência no Asaas (cobranças pagas permanecem). */
  async deleteSubscription(asaasSubscriptionId: string): Promise<void> {
    await this.request(`/subscriptions/${encodeURIComponent(asaasSubscriptionId)}`, {
      method: 'DELETE',
    });
  }
}
