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
  city?: string;
  address?: string;
  instagram_url?: string;
  google_review_url?: string;
  website_url?: string;
  contact_email?: string;
}

export function buildDemoCompanyPayload(
  input: DemoCompanyInput & { slug: string; owner_id?: string },
): {
  title: string;
  segment: string;
  whatsapp_number: string;
  subtitle: string;
  description: string;
  image_url: string;
  city: string;
  address: string | null;
  google_review_url: string | null;
  website_url: string | null;
  slug: string;
  owner_id?: string;
  plan_type: 'demo';
  is_active: boolean;
  social_media: Record<string, string> | null;
} {
  const phone = input.whatsapp_number.replace(/\D/g, '');
  const socialMedia: Record<string, string> = {};

  const instagramUrl = input.instagram_url?.trim();
  if (instagramUrl) socialMedia.instagram = instagramUrl;

  return {
    title: input.title.trim(),
    segment: input.segment.trim(),
    whatsapp_number: phone,
    subtitle: `${input.segment.trim()} — perfil em versão Demo`,
    description: input.description?.trim() || '',
    image_url: input.image_url || '',
    city: input.city?.trim() || '',
    address: input.address?.trim() || null,
    google_review_url: input.google_review_url?.trim() || null,
    website_url: input.website_url?.trim() || null,
    slug: input.slug,
    owner_id: input.owner_id,
    plan_type: 'demo',
    review_status: 'pending',
    is_active: false,
    social_media: Object.keys(socialMedia).length > 0 ? socialMedia : null,
    contact_email: input.contact_email?.trim() || input.owner_id || null,
  };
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
      const payload = buildDemoCompanyPayload({
        ...input,
        slug,
        owner_id: user.id,
        contact_email: user.email || input.contact_email || '',
      });

      const { data, error } = await supabase
        .from('companies')
        .insert(payload)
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
      address: string;
      google_review_url: string;
      website_url: string;
      image_url: string;
      description: string;
      social_media: Record<string, string>;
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
