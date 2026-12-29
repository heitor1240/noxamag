import {
  ApiError,
  sendApiError,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth.js';
import { getAsaasConfig } from '../_lib/asaas.js';
import { SupabaseBillingStore, requireServiceSupabase } from '../_lib/billingStore.js';
import {
  isValidWebhookToken,
  processAsaasEvent,
  type AsaasWebhookEvent,
} from '../_lib/billing.js';

/**
 * POST /api/billing/webhook
 *
 * Recebe os eventos do Asaas (cobranças e assinaturas). É o único
 * caminho que libera ou revoga o premium automaticamente:
 * - valida o token do header `asaas-access-token`;
 * - processa de forma idempotente pelo id do evento;
 * - confere o valor antes de liberar;
 * - responde 200 para eventos conhecidos, repetidos ou ignorados,
 *   para o Asaas não pausar a fila de sincronização.
 */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      throw new ApiError('Método não permitido.', 405);
    }

    const config = getAsaasConfig();
    if (!config) {
      throw new ApiError('Pagamentos ainda não configurados.', 503);
    }

    if (!isValidWebhookToken(req.headers['asaas-access-token'], config.webhookToken)) {
      throw new ApiError('Token do webhook inválido.', 401);
    }

    const event = (req.body ?? {}) as AsaasWebhookEvent;
    const store = new SupabaseBillingStore(requireServiceSupabase());
    const result = await processAsaasEvent(store, event);

    res.status(200).json({ received: true, ...result });
  } catch (error) {
    sendApiError(res, error);
  }
}
