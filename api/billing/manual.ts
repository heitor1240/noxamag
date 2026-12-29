import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import {
  ApiError,
  requireAuthenticatedUser,
  sendApiError,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/auth.js';
import { ManualPaymentConflict, registerManualPayment } from '../_lib/billing.js';
import { SupabaseBillingStore, requireServiceSupabase } from '../_lib/billingStore.js';

/**
 * POST /api/billing/manual { companyId }
 *
 * Somente admin: registra pagamento manual (dinheiro na hora) de
 * R$ 100 e libera/estende o premium por 1 mês, com histórico em
 * payment_events (provider 'manual'). Nenhuma cobrança é criada.
 */

const manualSchema = z.object({ companyId: z.string().uuid() }).strict();

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      throw new ApiError('Método não permitido.', 405);
    }

    const parsed = manualSchema.safeParse(req.body);
    if (!parsed.success) throw new ApiError('Empresa inválida.', 400);

    const { supabase, user } = await requireAuthenticatedUser(req);

    // Papel admin existente (user_roles), conferido no servidor com
    // o cliente do próprio usuário (RLS) — nunca confiar no front.
    const { data: role } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();
    if (!role) throw new ApiError('Somente o administrador pode registrar pagamento manual.', 403);

    const serviceSupabase = requireServiceSupabase();
    const { data: company } = await serviceSupabase
      .from('companies')
      .select('id, title')
      .eq('id', parsed.data.companyId)
      .maybeSingle();
    if (!company) throw new ApiError('Empresa não encontrada.', 404);

    const store = new SupabaseBillingStore(serviceSupabase);
    try {
      const result = await registerManualPayment(store, {
        companyId: company.id,
        registeredBy: user.email ?? user.id,
        eventId: `manual-${randomUUID()}`,
      });
      res.status(201).json({
        company: company.title,
        periodEnd: result.periodEnd.toISOString(),
        extended: result.extended,
        message: `Pagamento manual registrado. ${company.title} premium até ${result.periodEnd.toLocaleDateString('pt-BR')}.`,
      });
    } catch (error) {
      if (error instanceof ManualPaymentConflict) {
        throw new ApiError(error.message, 409);
      }
      throw error;
    }
  } catch (error) {
    sendApiError(res, error);
  }
}
