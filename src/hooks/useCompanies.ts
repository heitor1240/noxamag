import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Json, Tables } from '@/integrations/supabase/types';

export interface DayHours {
  open: string;
  close: string;
  is24h?: boolean;
}

export interface BusinessHours {
  [key: string]: DayHours | null;
}

export interface SocialMedia {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  tiktok?: string;
  pinterest?: string;
}

export type CompanyReviewStatus = 'pending' | 'approved' | 'rejected';

export interface Company {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image_url: string;
  rating: number;
  whatsapp_number: string;
  city: string;
  cities: string[];
  segment: string;
  subcategory: string | null;
  subcategories: string[];
  website_url: string | null;
  google_review_url: string | null;
  address: string | null;
  business_hours: BusinessHours;
  social_media: SocialMedia;
  is_active: boolean;
  is_24h: boolean;
  keywords: string[];
  slug: string;
  display_order: number;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
  plan_type: string;
  review_status: CompanyReviewStatus;
  rejection_reason: string | null;
  contact_email: string | null;
  owner_id: string | null;
}

export type PublicCompany = Pick<
  Company,
  | 'id'
  | 'title'
  | 'subtitle'
  | 'description'
  | 'image_url'
  | 'rating'
  | 'whatsapp_number'
  | 'city'
  | 'cities'
  | 'segment'
  | 'subcategory'
  | 'subcategories'
  | 'website_url'
  | 'google_review_url'
  | 'address'
  | 'business_hours'
  | 'social_media'
  | 'is_active'
  | 'is_24h'
  | 'keywords'
  | 'slug'
  | 'display_order'
  | 'latitude'
  | 'longitude'
  | 'plan_type'
  | 'review_status'
>;

export type CompanyInsert = Omit<
  Company,
  | 'id'
  | 'created_at'
  | 'updated_at'
  | 'display_order'
  | 'plan_type'
  | 'owner_id'
  | 'review_status'
  | 'rejection_reason'
  | 'contact_email'
> & {
  review_status?: CompanyReviewStatus;
  rejection_reason?: string | null;
  contact_email?: string | null;
};
export type CompanyUpdate = Partial<CompanyInsert & Pick<Company, 'plan_type'>>;

type CompanyRow = Tables<'companies'>;

const PUBLIC_COMPANY_COLUMNS =
  'id, title, subtitle, description, image_url, rating, whatsapp_number, city, cities, segment, subcategory, subcategories, website_url, google_review_url, address, business_hours, social_media, is_active, is_24h, keywords, slug, display_order, latitude, longitude, plan_type, review_status' as const;

const transformCompany = (data: CompanyRow): Company => ({
  ...data,
  business_hours: (data.business_hours || {}) as unknown as BusinessHours,
  social_media: (data.social_media || {}) as SocialMedia,
  keywords: (data.keywords || []) as string[],
  cities: (data.cities || []) as string[],
  subcategories: (data.subcategories || []) as string[],
  is_active: data.is_active ?? true,
  is_24h: data.is_24h ?? false,
  latitude: data.latitude ?? null,
  longitude: data.longitude ?? null,
  review_status: (data.review_status ?? 'approved') as CompanyReviewStatus,
  rejection_reason: data.rejection_reason ?? null,
  contact_email: data.contact_email ?? null,
});

const transformPublicCompany = (
  data: Pick<CompanyRow, keyof PublicCompany>,
): PublicCompany => ({
  id: data.id,
  title: data.title,
  subtitle: data.subtitle ?? '',
  description: data.description ?? '',
  image_url: data.image_url ?? '',
  rating: data.rating ?? 0,
  whatsapp_number: data.whatsapp_number ?? '',
  city: data.city ?? '',
  cities: (data.cities || []) as string[],
  segment: data.segment ?? '',
  subcategory: data.subcategory ?? null,
  subcategories: (data.subcategories || []) as string[],
  website_url: data.website_url ?? null,
  google_review_url: data.google_review_url ?? null,
  address: data.address ?? null,
  business_hours: (data.business_hours || {}) as unknown as BusinessHours,
  social_media: (data.social_media || {}) as SocialMedia,
  is_active: data.is_active ?? true,
  is_24h: data.is_24h ?? false,
  keywords: (data.keywords || []) as string[],
  slug: data.slug ?? '',
  display_order: data.display_order ?? 0,
  latitude: data.latitude ?? null,
  longitude: data.longitude ?? null,
  plan_type: data.plan_type ?? 'demo',
  review_status: (data.review_status ?? 'approved') as CompanyReviewStatus,
});

export function useCompanies(includeInactive = false) {
  return useQuery({
    queryKey: ['companies', includeInactive],
    queryFn: async () => {
      let query = supabase
        .from('companies')
        .select('*')
        .order('display_order', { ascending: true });

      if (!includeInactive) {
        query = query
          .eq('is_active', true)
          .neq('review_status', 'pending')
          .neq('review_status', 'rejected');
      }

      const { data, error } = await query;

      if (error) throw error;
      return (data || []).map(transformCompany);
    },
  });
}

export function usePublicCompanies() {
  return useQuery({
    queryKey: ['companies', 'public'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('companies')
        .select(PUBLIC_COMPANY_COLUMNS)
        .eq('is_active', true)
        .eq('review_status', 'approved')
        .order('display_order', { ascending: true });

      if (error) throw error;
      return (data || []).map(transformPublicCompany);
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCompany(slug: string | undefined) {
  return useQuery({
    queryKey: ['company', slug],
    queryFn: async () => {
      if (!slug) return null;
      const { data, error } = await supabase
        .from('companies')
        .select(PUBLIC_COMPANY_COLUMNS)
        .eq('slug', slug)
        .eq('is_active', true)
        .eq('review_status', 'approved')
        .single();

      if (error) throw error;
      return transformPublicCompany(data);
    },
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (company: CompanyInsert) => {
      const dbCompany = {
        ...company,
        review_status: company.review_status ?? 'approved',
        business_hours: company.business_hours as unknown as Json,
        social_media: company.social_media as unknown as Json,
      };

      const { data, error } = await supabase.from('companies').insert(dbCompany).select().single();

      if (error) throw error;
      return transformCompany(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Empresa criada com sucesso!');
    },
    onError: (error) => {
      console.error('Error creating company:', error);
      toast.error('Erro ao criar empresa');
    },
  });
}

export function useUpdateCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: CompanyUpdate & { id: string }) => {
      const dbUpdates = {
        ...updates,
        business_hours: updates.business_hours as unknown as Json,
        social_media: updates.social_media as unknown as Json,
      };

      const { data, error } = await supabase
        .from('companies')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return transformCompany(data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company', data.slug] });
      toast.success('Empresa atualizada com sucesso!');
    },
    onError: (error) => {
      console.error('Error updating company:', error);
      toast.error('Erro ao atualizar empresa');
    },
  });
}

export function useDeleteCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('companies').delete().eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Empresa excluída com sucesso!');
    },
    onError: (error) => {
      console.error('Error deleting company:', error);
      toast.error('Erro ao excluir empresa');
    },
  });
}

export function useToggleCompanyActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { data, error } = await supabase
        .from('companies')
        .update({ is_active })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return transformCompany(data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success(data.is_active ? 'Empresa ativada!' : 'Empresa suspensa!');
    },
    onError: (error) => {
      console.error('Error toggling company:', error);
      toast.error('Erro ao alterar status da empresa');
    },
  });
}

export function useReorderCompanies() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: { id: string; display_order: number }[]) => {
      const promises = updates.map(({ id, display_order }) =>
        supabase.from('companies').update({ display_order }).eq('id', id),
      );

      const results = await Promise.all(promises);
      const error = results.find((r) => r.error)?.error;
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      queryClient.invalidateQueries({ queryKey: ['company'] });
      toast.success('Ordem atualizada!');
    },
    onError: (error) => {
      console.error('Error reordering companies:', error);
      toast.error('Erro ao reordenar empresas');
    },
  });
}

export async function uploadCompanyImage(file: File, ownerId?: string): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${ownerId ? `${ownerId}/` : ''}${crypto.randomUUID()}.${fileExt}`;

  const { error } = await supabase.storage.from('company-images').upload(fileName, file);

  if (error) throw error;

  const {
    data: { publicUrl },
  } = supabase.storage.from('company-images').getPublicUrl(fileName);

  return publicUrl;
}

export async function deleteCompanyImage(imageUrl: string): Promise<void> {
  const fileName = imageUrl.split('/').pop();
  if (!fileName) return;

  await supabase.storage.from('company-images').remove([fileName]);
}
