import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Json, Tables } from '@/integrations/supabase/types';
import {
  normalizeCompanyProfileSettings,
  type CompanyProfileSettings,
} from '@/lib/companyProfileSettings';
import {
  COMPANY_GALLERY_IMAGE_TYPES,
  MAX_COMPANY_GALLERY_IMAGE_SIZE,
  normalizeCompanyGalleryItems,
  type CompanyGalleryItem,
} from '@/lib/companyGallery';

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
  cover_url: string | null;
  logo_url: string | null;
  rating: number;
  whatsapp_number: string;
  city: string;
  cities: string[];
  segment: string;
  subcategory: string | null;
  subcategories: string[];
  website_url: string | null;
  google_review_url: string | null;
  google_rating: number | null;
  google_review_count: number | null;
  google_rating_updated_at: string | null;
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
  profile_settings: CompanyProfileSettings;
  gallery_items: CompanyGalleryItem[];
  review_status: CompanyReviewStatus;
  rejection_reason: string | null;
  contact_email: string | null;
  owner_id: string | null;
}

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
  | 'profile_settings'
  | 'gallery_items'
> & {
  profile_settings?: CompanyProfileSettings;
  gallery_items?: CompanyGalleryItem[];
  review_status?: CompanyReviewStatus;
  rejection_reason?: string | null;
  contact_email?: string | null;
};
export type CompanyUpdate = Partial<CompanyInsert & Pick<Company, 'plan_type'>>;

type CompanyRow = Tables<'companies'>;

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
  google_rating: data.google_rating ?? null,
  google_review_count: data.google_review_count ?? null,
  google_rating_updated_at: data.google_rating_updated_at ?? null,
  cover_url: data.cover_url ?? null,
  logo_url: data.logo_url ?? null,
  profile_settings: normalizeCompanyProfileSettings(data.profile_settings),
  gallery_items: normalizeCompanyGalleryItems(data.gallery_items),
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

export function useCompany(slug: string | undefined) {
  return useQuery({
    queryKey: ['company', slug],
    queryFn: async () => {
      if (!slug) return null;
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) throw error;
      return transformCompany(data);
    },
    enabled: !!slug,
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

export async function uploadCompanyGalleryImage(file: File, companyId: string): Promise<string> {
  if (!COMPANY_GALLERY_IMAGE_TYPES.some((type) => type === file.type)) {
    throw new Error('Use uma foto JPG, PNG ou WEBP.');
  }
  if (file.size > MAX_COMPANY_GALLERY_IMAGE_SIZE) {
    throw new Error('Cada foto da galeria pode ter no máximo 5 MB.');
  }

  const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
  const filePath = `gallery/${companyId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage
    .from('company-gallery')
    .upload(filePath, file, { contentType: file.type, cacheControl: '31536000' });

  if (error) throw error;

  const {
    data: { publicUrl },
  } = supabase.storage.from('company-gallery').getPublicUrl(filePath);

  return publicUrl;
}

export async function deleteCompanyGalleryImage(imageUrl: string, companyId: string): Promise<void> {
  const url = new URL(imageUrl);
  const bucketUrl = new URL(supabase.storage.from('company-gallery').getPublicUrl('').data.publicUrl);
  const bucketPath = `${bucketUrl.pathname.replace(/\/$/, '')}/`;

  if (url.origin !== bucketUrl.origin || !url.pathname.startsWith(bucketPath)) return;

  const objectPath = decodeURIComponent(url.pathname.slice(bucketPath.length));
  if (!objectPath.startsWith(`gallery/${companyId}/`)) return;

  const { error } = await supabase.storage.from('company-gallery').remove([objectPath]);
  if (error) throw error;
}

export async function deleteCompanyImage(imageUrl: string): Promise<void> {
  const fileName = imageUrl.split('/').pop();
  if (!fileName) return;

  await supabase.storage.from('company-images').remove([fileName]);
}
