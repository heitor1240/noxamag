import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { slugify } from '@/lib/slugify';
import { toast } from 'sonner';

export interface DemoCompanyInput {
  title: string;
  segment: string;
  whatsapp_number: string;
  image_url?: string;
  description?: string;
}

/** Empresa do usuário logado (1 por conta) */
export function useMyCompany() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['my-company', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .eq('owner_id', user!.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
  });
}

async function buildUniqueSlug(title: string) {
  const base = slugify(title) || 'empresa';
  const { data } = await supabase.from('companies').select('slug').ilike('slug', `${base}%`);
  const taken = new Set((data || []).map((c) => c.slug));
  if (!taken.has(base)) return base;
  let i = 2;
  while (taken.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

export function useCreateDemoCompany() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: DemoCompanyInput) => {
      if (!user) throw new Error('Você precisa estar logado.');

      const slug = await buildUniqueSlug(input.title);

      const { data, error } = await supabase
        .from('companies')
        .insert({
          title: input.title.trim(),
          segment: input.segment.trim(),
          whatsapp_number: input.whatsapp_number.replace(/\D/g, ''),
          subtitle: `${input.segment.trim()} — perfil em versão Demo`,
          description: input.description?.trim() || '',
          image_url: input.image_url || '',
          city: '',
          slug,
          owner_id: user.id,
          plan_type: 'demo',
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-company'] });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Empresa criada em versão Demo!');
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Erro ao criar empresa';
      if (message.includes('companies_owner_id_unique')) {
        toast.error('Você já possui uma empresa cadastrada.');
      } else {
        toast.error(message);
      }
    },
  });
}

export function useUpdateMyCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: { id: string } & Partial<{
      title: string;
      segment: string;
      whatsapp_number: string;
      subtitle: string;
      city: string;
      image_url: string;
      description: string;
    }>) => {
      const { data, error } = await supabase
        .from('companies')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-company'] });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Dados atualizados!');
    },
    onError: () => toast.error('Erro ao atualizar os dados'),
  });
}
