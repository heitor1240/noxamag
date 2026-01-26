import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export interface Favorite {
  id: string;
  user_id: string;
  company_id: string;
  created_at: string;
}

export function useFavorites() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["favorites", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("favorites")
        .select("*")
        .eq("user_id", user.id);
      
      if (error) throw error;
      return data as Favorite[];
    },
    enabled: !!user,
  });
}

export function useFavoriteCompanyIds() {
  const { data: favorites = [] } = useFavorites();
  return new Set(favorites.map(f => f.company_id));
}

export function useIsFavorite(companyId: string) {
  const favoriteIds = useFavoriteCompanyIds();
  return favoriteIds.has(companyId);
}

export function useAddFavorite() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (companyId: string) => {
      if (!user) throw new Error("Usuário não autenticado");
      
      const { data, error } = await supabase
        .from("favorites")
        .insert({ user_id: user.id, company_id: companyId })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast.success("Adicionado aos favoritos!");
    },
    onError: (error: Error) => {
      console.error("Error adding favorite:", error);
      if (error.message.includes("duplicate")) {
        toast.info("Já está nos favoritos");
      } else {
        toast.error("Erro ao adicionar favorito");
      }
    },
  });
}

export function useRemoveFavorite() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (companyId: string) => {
      if (!user) throw new Error("Usuário não autenticado");
      
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("company_id", companyId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast.success("Removido dos favoritos");
    },
    onError: (error) => {
      console.error("Error removing favorite:", error);
      toast.error("Erro ao remover favorito");
    },
  });
}

export function useToggleFavorite() {
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();
  const { data: favorites = [] } = useFavorites();
  
  const toggle = async (companyId: string) => {
    const isFavorite = favorites.some(f => f.company_id === companyId);
    
    if (isFavorite) {
      await removeFavorite.mutateAsync(companyId);
    } else {
      await addFavorite.mutateAsync(companyId);
    }
  };
  
  return {
    toggle,
    isLoading: addFavorite.isPending || removeFavorite.isPending,
  };
}
