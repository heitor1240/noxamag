import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface SubscriptionStatus {
  status: 'pending' | 'active' | 'past_due' | 'canceled' | 'refunded' | 'inactive' | 'expired';
  billingType: string;
  value: number;
  currentPeriodEnd: string | null;
  nextDueDate: string | null;
  graceUntil: string | null;
  cancelAtPeriodEnd: boolean;
  checkoutUrl: string | null;
}

export interface SubscriptionResponse {
  configured: boolean;
  planType: string;
  subscription: SubscriptionStatus | null;
  message?: string;
  error?: string;
}

async function requestBilling<T>(
  path: string,
  method: 'GET' | 'POST' | 'DELETE',
  body?: unknown,
): Promise<T> {
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error('Você precisa estar logado para assinar.');

  const response = await fetch(path, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const result = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    throw new Error(result.error || 'Não foi possível concluir a operação de assinatura.');
  }
  return result as T;
}

export function useSubscriptionStatus(enabled = true) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['my-subscription', user?.id],
    enabled: enabled && Boolean(user),
    queryFn: () => requestBilling<SubscriptionResponse>('/api/billing/subscription', 'GET'),
  });
}

export function useStartCheckout() {
  return useMutation({
    mutationFn: async (method: 'pix' | 'card') => {
      const result = await requestBilling<{ checkoutUrl: string }>(
        '/api/billing/checkout',
        'POST',
        { method },
      );
      return result.checkoutUrl;
    },
    onSuccess: (checkoutUrl) => {
      // Página hospedada do Asaas: Pix ou cartão são informados lá,
      // nunca no NoxaMag. O premium libera após a confirmação.
      window.location.assign(checkoutUrl);
    },
    onError: (error: unknown) => {
      toast.error(
        error instanceof Error ? error.message : 'Não foi possível iniciar a assinatura.',
      );
    },
  });
}

export function useCancelSubscription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      requestBilling<SubscriptionResponse>('/api/billing/subscription', 'DELETE'),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['my-subscription'] });
      queryClient.invalidateQueries({ queryKey: ['my-company'] });
      toast.success(result.message || 'Assinatura cancelada.');
    },
    onError: (error: unknown) => {
      toast.error(
        error instanceof Error ? error.message : 'Não foi possível cancelar a assinatura.',
      );
    },
  });
}
