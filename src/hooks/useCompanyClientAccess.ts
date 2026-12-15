import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export function useCompanyClientAccess(companyId: string | undefined) {
  return useQuery({
    queryKey: ['company-client-access', companyId],
    enabled: !!companyId,
    queryFn: async () => {
      if (!companyId) return null;

      const { data, error } = await supabase
        .from('company_access')
        .select('email')
        .eq('company_id', companyId)
        .maybeSingle();

      if (error) throw error;
      return data?.email ?? '';
    },
  });
}

export function useUpdateCompanyClientAccess() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ companyId, email }: { companyId: string; email: string }) => {
      if (email) {
        const { error } = await supabase
          .from('company_access')
          .upsert({ company_id: companyId, email }, { onConflict: 'company_id' });

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('company_access')
          .delete()
          .eq('company_id', companyId);

        if (error) throw error;
      }

      return { companyId, email };
    },
    onSuccess: ({ companyId }) => {
      queryClient.invalidateQueries({ queryKey: ['company-client-access', companyId] });
      queryClient.invalidateQueries({ queryKey: ['my-company'] });
      toast.success('Acesso do cliente atualizado.');
    },
    onError: (error) => {
      console.error('Error updating company client access:', error);
      toast.error('Não foi possível atualizar o acesso do cliente.');
    },
  });
}
