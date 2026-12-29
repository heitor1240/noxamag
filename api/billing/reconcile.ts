import {
  ApiError,
  sendApiError,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth.js';
import { getAsaasConfig } from '../_lib/asaas.js';
import { SupabaseBillingStore, getServiceSupabase } from '../_lib/billingStore.js';
import { isValidWebhookToken, reconcileExpiredSubscriptions } from '../_lib/billing.js';

/**
 * GET /api/billing/reconcile (cron diário da Vercel)
 *
 * Volta para demo quem cancelou e o período pago terminou, ou quem
 * passou da tolerância de inadimplência. Protegido pelo CRON_SECRET
 * que a Vercel envia no header Authorization.
 */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  try {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      throw new ApiError('Método não permitido.', 405);
    }

    const cronSecret = process.env.CRON_SECRET?.trim();
    const authorization = req.headers.authorization;
    const bearer =
      typeof authorization === 'string' ? authorization.match(/^Bearer\s+(.+)$/i)?.[1] : undefined;
    if (!cronSecret || !isValidWebhookToken(bearer, cronSecret)) {
      throw new ApiError('Não autorizado.', 401);
    }

    const serviceSupabase = getServiceSupabase();
    if (!getAsaasConfig() || !serviceSupabase) {
      res.status(200).json({ configured: false, downgraded: 0 });
      return;
    }

    const store = new SupabaseBillingStore(serviceSupabase);
    const downgraded = await reconcileExpiredSubscriptions(store);
    res.status(200).json({ configured: true, downgraded });
  } catch (error) {
    sendApiError(res, error);
  }
}
