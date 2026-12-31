import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Tables } from '@/integrations/supabase/types';
import type { BusinessHours, SocialMedia } from '@/hooks/useCompanies';
import type { CompanyProfileSettings } from '@/lib/companyProfileSettings';
import type { CompanyGalleryItem } from '@/lib/companyGallery';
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
  google_rating?: number | null;
  google_review_count?: number | null;
  google_rating_updated_at?: string | null;
  website_url?: string;
}

type OwnCompanyResponse = {
  company: Tables<'companies'> | null;
  error?: string;
};

export interface MyCompanyUpdate {
  title?: string;
  segment?: string;
  whatsapp_number?: string;
  subtitle?: string;
  city?: string;
  cities?: string[];
  address?: string;
  subcategory?: string | null;
  subcategories?: string[];
  business_hours?: BusinessHours;
  keywords?: string[];
  latitude?: number | null;
  longitude?: number | null;
  google_review_url?: string;
  website_url?: string;
  image_url?: string;
  cover_url?: string | null;
  logo_url?: string | null;
  description?: string;
  social_media?: SocialMedia | null;
  profile_settings?: CompanyProfileSettings;
  gallery_items?: CompanyGalleryItem[];
}

async function requestOwnCompany(
  method: 'GET' | 'POST' | 'PATCH',
  body?: unknown,
): Promise<Tables<'companies'> | null> {
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error('Você precisa estar logado.');

  const response = await fetch('/api/companies/me', {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(
      'A API /api/companies/me não retornou JSON. No desenvolvimento local, execute "npm run dev:vercel" em vez de "npm run dev".',
    );
  }

  const result = (await response.json()) as OwnCompanyResponse;

  if (!response.ok) {
    throw new Error(result.error || 'Não foi possível concluir a solicitação.');
  }

  return result.company;
}

/** Empresa do usuário logado (1 por conta) */
export function useMyCompany() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['my-company', user?.id],
    enabled: !!user,
    queryFn: () => requestOwnCompany('GET'),
  });
}

export function useCreateDemoCompany() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: DemoCompanyInput) => {
      if (!user) throw new Error('Você precisa estar logado.');

      const company = await requestOwnCompany('POST', input);
      if (!company) throw new Error('A API não retornou os dados da empresa criada.');
      return company;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-company'] });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Empresa criada em versão Demo!');
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Erro ao criar empresa';
      toast.error(message);
    },
  });
}

export function useUpdateMyCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: MyCompanyUpdate) => {
      const company = await requestOwnCompany('PATCH', updates);
      if (!company) throw new Error('A API não retornou os dados da empresa atualizada.');
      return company;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-company'] });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Dados atualizados!');
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar os dados.';
      toast.error(message);
    },
  });
}
