import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { useAuth } from '@/contexts/AuthContext';

export type CompanyProduct = Tables<'company_products'>;

export type CompanyProductInput = Pick<
  CompanyProduct,
  'name' | 'description' | 'price' | 'image_url' | 'is_active'
>;

interface ProductApiResponse {
  products?: CompanyProduct[];
  nextOffset?: number | null;
  product?: CompanyProduct;
  success?: boolean;
  error?: string;
}

async function requestProducts(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body?: unknown,
  offset?: number,
): Promise<ProductApiResponse> {
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error('Você precisa estar logado.');

  const url =
    method === 'GET' && offset !== undefined
      ? `/api/companies/me/products?offset=${offset}`
      : '/api/companies/me/products';
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const result = (await response.json()) as ProductApiResponse;

  if (!response.ok) {
    throw new Error(result.error || 'Não foi possível concluir a operação com o produto.');
  }

  return result;
}

function useInvalidateCompanyProducts() {
  const queryClient = useQueryClient();

  return (companyId: string) => {
    queryClient.invalidateQueries({ queryKey: ['my-company-products', companyId] });
    queryClient.invalidateQueries({ queryKey: ['company-products', companyId] });
  };
}

function showProductError(error: unknown) {
  toast.error(error instanceof Error ? error.message : 'Erro ao salvar o produto.');
}

export function useMyCompanyProducts(companyId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['my-company-products', companyId],
    enabled: Boolean(user && companyId),
    queryFn: async () => {
      const products: CompanyProduct[] = [];
      let offset = 0;

      while (true) {
        const result = await requestProducts('GET', undefined, offset);
        if (!Array.isArray(result.products) || result.nextOffset === undefined) {
          throw new Error('A API não retornou a lista de produtos.');
        }

        products.push(...result.products);
        if (result.nextOffset === null) break;
        offset = result.nextOffset;
      }

      return products;
    },
  });
}

export function usePublicCompanyProducts(companyId: string) {
  return useQuery({
    queryKey: ['company-products', companyId],
    enabled: Boolean(companyId),
    queryFn: async () => {
      const pageSize = 500;
      const products: CompanyProduct[] = [];

      for (let from = 0; ; from += pageSize) {
        const { data, error } = await supabase
          .from('company_products')
          .select('*')
          .eq('company_id', companyId)
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .range(from, from + pageSize - 1);

        if (error) throw error;

        const page = data || [];
        products.push(...page);
        if (page.length < pageSize) break;
      }

      return products;
    },
  });
}

export function useCreateCompanyProduct(companyId: string) {
  const invalidate = useInvalidateCompanyProducts();

  return useMutation({
    mutationFn: async (input: CompanyProductInput) => {
      const result = await requestProducts('POST', input);
      if (!result.product) throw new Error('A API não retornou o produto criado.');
      return result.product;
    },
    onSuccess: () => {
      invalidate(companyId);
      toast.success('Produto adicionado ao catálogo.');
    },
  });
}

export function useUpdateCompanyProduct(companyId: string) {
  const invalidate = useInvalidateCompanyProducts();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CompanyProductInput> & { id: string }) => {
      const result = await requestProducts('PATCH', { id, ...updates });
      if (!result.product) throw new Error('A API não retornou o produto atualizado.');
      return result.product;
    },
    onSuccess: () => {
      invalidate(companyId);
      toast.success('Produto atualizado.');
    },
  });
}

export function useDeleteCompanyProduct(companyId: string) {
  const invalidate = useInvalidateCompanyProducts();

  return useMutation({
    mutationFn: async (id: string) => {
      await requestProducts('DELETE', { id });
    },
    onSuccess: () => {
      invalidate(companyId);
      toast.success('Produto removido.');
    },
    onError: showProductError,
  });
}
