import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface Company {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image_url: string;
  rating: number;
  whatsapp_number: string;
  city: string;
  segment: string;
  website_url: string | null;
  google_review_url: string | null;
  slug: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type CompanyInsert = Omit<Company, "id" | "created_at" | "updated_at" | "display_order">;
export type CompanyUpdate = Partial<CompanyInsert>;

export function useCompanies() {
  return useQuery({
    queryKey: ["companies"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("companies")
        .select("*")
        .order("display_order", { ascending: true });
      
      if (error) throw error;
      return data as Company[];
    },
  });
}

export function useCompany(slug: string | undefined) {
  return useQuery({
    queryKey: ["company", slug],
    queryFn: async () => {
      if (!slug) return null;
      const { data, error } = await supabase
        .from("companies")
        .select("*")
        .eq("slug", slug)
        .single();
      
      if (error) throw error;
      return data as Company;
    },
    enabled: !!slug,
  });
}

export function useCreateCompany() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (company: CompanyInsert) => {
      const { data, error } = await supabase
        .from("companies")
        .insert(company)
        .select()
        .single();
      
      if (error) throw error;
      return data as Company;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast.success("Empresa criada com sucesso!");
    },
    onError: (error) => {
      console.error("Error creating company:", error);
      toast.error("Erro ao criar empresa");
    },
  });
}

export function useUpdateCompany() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: CompanyUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("companies")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Company;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      queryClient.invalidateQueries({ queryKey: ["company", data.slug] });
      toast.success("Empresa atualizada com sucesso!");
    },
    onError: (error) => {
      console.error("Error updating company:", error);
      toast.error("Erro ao atualizar empresa");
    },
  });
}

export function useDeleteCompany() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("companies")
        .delete()
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast.success("Empresa excluída com sucesso!");
    },
    onError: (error) => {
      console.error("Error deleting company:", error);
      toast.error("Erro ao excluir empresa");
    },
  });
}

export function useReorderCompanies() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (updates: { id: string; display_order: number }[]) => {
      const promises = updates.map(({ id, display_order }) =>
        supabase
          .from("companies")
          .update({ display_order })
          .eq("id", id)
      );
      
      const results = await Promise.all(promises);
      const error = results.find(r => r.error)?.error;
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      toast.success("Ordem atualizada!");
    },
    onError: (error) => {
      console.error("Error reordering companies:", error);
      toast.error("Erro ao reordenar empresas");
    },
  });
}
export async function uploadCompanyImage(file: File): Promise<string> {
  const fileExt = file.name.split(".").pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  
  const { error } = await supabase.storage
    .from("company-images")
    .upload(fileName, file);
  
  if (error) throw error;
  
  const { data: { publicUrl } } = supabase.storage
    .from("company-images")
    .getPublicUrl(fileName);
  
  return publicUrl;
}

export async function deleteCompanyImage(imageUrl: string): Promise<void> {
  const fileName = imageUrl.split("/").pop();
  if (!fileName) return;
  
  await supabase.storage
    .from("company-images")
    .remove([fileName]);
}
