import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { publicCompanyFaqs, type CompanyFaq, type CompanyFaqInput } from '@/lib/companyFaq';

export type { CompanyFaq, CompanyFaqInput };

interface FaqApiResponse {
  faqs?: CompanyFaq[];
  faq?: CompanyFaq;
  success?: boolean;
  error?: string;
}

async function requestFaqs(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body?: unknown,
): Promise<FaqApiResponse> {
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error('Você precisa estar logado.');

  const response = await fetch('/api/companies/me/faqs', {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const result = (await response.json()) as FaqApiResponse;

  if (!response.ok) {
    throw new Error(result.error || 'Não foi possível concluir a operação com a pergunta.');
  }

  return result;
}

function useInvalidateCompanyFaqs() {
  const queryClient = useQueryClient();

  return (companyId: string) => {
    queryClient.invalidateQueries({ queryKey: ['my-company-faqs', companyId] });
    queryClient.invalidateQueries({ queryKey: ['company-faqs', companyId] });
  };
}

function showFaqError(error: unknown) {
  toast.error(error instanceof Error ? error.message : 'Erro ao salvar a pergunta.');
}

export function useMyCompanyFaqs(companyId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['my-company-faqs', companyId],
    enabled: Boolean(user && companyId),
    queryFn: async () => {
      const result = await requestFaqs('GET');
      if (!Array.isArray(result.faqs)) {
        throw new Error('A API não retornou a lista de perguntas.');
      }
      return result.faqs;
    },
  });
}

export function usePublicCompanyFaqs(companyId: string, enabled = true) {
  return useQuery({
    queryKey: ['company-faqs', companyId],
    enabled: Boolean(companyId) && enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_faqs')
        .select('*')
        .eq('company_id', companyId)
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true });

      // Sem a migração aplicada a tabela ainda não existe; o perfil
      // público continua funcionando, apenas sem a seção de perguntas.
      if (error) return [];
      return publicCompanyFaqs(data || []);
    },
  });
}

export function useCreateCompanyFaq(companyId: string) {
  const invalidate = useInvalidateCompanyFaqs();

  return useMutation({
    mutationFn: async (input: CompanyFaqInput) => {
      const result = await requestFaqs('POST', input);
      if (!result.faq) throw new Error('A API não retornou a pergunta criada.');
      return result.faq;
    },
    onSuccess: () => {
      invalidate(companyId);
      toast.success('Pergunta adicionada ao perfil.');
    },
    onError: showFaqError,
  });
}

export function useUpdateCompanyFaq(companyId: string) {
  const invalidate = useInvalidateCompanyFaqs();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CompanyFaqInput> & { id: string }) => {
      const result = await requestFaqs('PATCH', { id, ...updates });
      if (!result.faq) throw new Error('A API não retornou a pergunta atualizada.');
      return result.faq;
    },
    onSuccess: () => {
      invalidate(companyId);
      toast.success('Pergunta atualizada.');
    },
    onError: showFaqError,
  });
}

export function useDeleteCompanyFaq(companyId: string) {
  const invalidate = useInvalidateCompanyFaqs();

  return useMutation({
    mutationFn: async (id: string) => {
      await requestFaqs('DELETE', { id });
    },
    onSuccess: () => {
      invalidate(companyId);
      toast.success('Pergunta removida.');
    },
    onError: showFaqError,
  });
}
