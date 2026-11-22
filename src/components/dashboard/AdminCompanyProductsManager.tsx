import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import type { Company } from '@/hooks/useCompanies';
import { uploadCompanyImage } from '@/hooks/useCompanies';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type CompanyProduct = Tables<'company_products'>;

interface AdminCompanyProductsManagerProps {
  companies: Company[];
}

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  imageUrl: '',
  isActive: true,
};

function formatPrice(price: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
}

export function AdminCompanyProductsManager({ companies }: AdminCompanyProductsManagerProps) {
  const queryClient = useQueryClient();
  const [companyId, setCompanyId] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CompanyProduct | null>(null);
  const [deleting, setDeleting] = useState<CompanyProduct | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const selectedCompany = companies.find((company) => company.id === companyId);

  const productsQuery = useQuery({
    queryKey: ['admin-company-products', companyId],
    enabled: Boolean(companyId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_products')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const saveProduct = useMutation({
    mutationFn: async () => {
      if (!companyId) throw new Error('Selecione uma empresa.');

      const parsedPrice = form.price.trim() ? Number(form.price.replace(',', '.')) : null;
      if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
        throw new Error('Informe um preço válido.');
      }

      setUploading(Boolean(imageFile));
      let imageUrl = form.imageUrl || null;
      if (imageFile) {
        imageUrl = await uploadCompanyImage(imageFile, selectedCompany?.owner_id || undefined);
      }

      const values = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: parsedPrice,
        image_url: imageUrl,
        is_active: form.isActive,
        updated_at: new Date().toISOString(),
      };

      if (editing) {
        const { error } = await supabase
          .from('company_products')
          .update(values)
          .eq('id', editing.id)
          .eq('company_id', companyId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('company_products').insert({
          company_id: companyId,
          ...values,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-company-products', companyId] });
      queryClient.invalidateQueries({ queryKey: ['company-products', companyId] });
      toast.success(editing ? 'Produto atualizado.' : 'Produto criado.');
      setEditing(null);
      setForm(EMPTY_FORM);
      setImageFile(null);
      setFormOpen(false);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Não foi possível salvar o produto.');
    },
    onSettled: () => setUploading(false),
  });

  const deleteProduct = useMutation({
    mutationFn: async (product: CompanyProduct) => {
      const { error } = await supabase
        .from('company_products')
        .delete()
        .eq('id', product.id)
        .eq('company_id', companyId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-company-products', companyId] });
      queryClient.invalidateQueries({ queryKey: ['company-products', companyId] });
      toast.success('Produto excluído.');
      setDeleting(null);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Não foi possível excluir o produto.');
    },
  });

  const startEditing = (product: CompanyProduct) => {
    setEditing(product);
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price === null ? '' : String(product.price),
      imageUrl: product.image_url || '',
      isActive: product.is_active,
    });
    setImageFile(null);
    setFormOpen(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error('Informe o nome do produto.');
      return;
    }
    saveProduct.mutate();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Empresa</Label>
        <Select
          value={companyId}
          onValueChange={(value) => {
            setCompanyId(value);
            setFormOpen(false);
            setEditing(null);
          }}
        >
          <SelectTrigger className="max-w-xl bg-card">
            <SelectValue placeholder="Selecione uma empresa" />
          </SelectTrigger>
          <SelectContent>
            {companies.map((company) => (
              <SelectItem key={company.id} value={company.id}>
                {company.title} — {company.plan_type === 'demo' ? 'Demo' : 'Premium'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {companyId && (
        <section className="space-y-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Package className="h-5 w-5" />
                Produtos
              </h2>
              <p className="text-sm text-muted-foreground">
                Gerencie o catálogo de {selectedCompany?.title}.
              </p>
            </div>
            {!formOpen && (
              <Button
                type="button"
                className="gap-2"
                onClick={() => {
                  setEditing(null);
                  setForm(EMPTY_FORM);
                  setImageFile(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Novo produto
              </Button>
            )}
          </div>

          {formOpen && (
            <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-border p-4">
              <div className="space-y-2">
                <Label htmlFor="admin-product-name">Nome</Label>
                <Input
                  id="admin-product-name"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  maxLength={120}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-product-description">Descrição</Label>
                <Textarea
                  id="admin-product-description"
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, description: event.target.value }))
                  }
                  maxLength={3000}
                  rows={3}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="admin-product-price">Preço</Label>
                  <Input
                    id="admin-product-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, price: event.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-product-image">Imagem</Label>
                  <Input
                    id="admin-product-image"
                    type="file"
                    accept="image/*"
                    onChange={(event) => setImageFile(event.target.files?.[0] || null)}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, isActive: event.target.checked }))
                  }
                  className="h-4 w-4 accent-primary"
                />
                Exibir no perfil público
              </label>
              <div className="flex gap-2">
                <Button type="submit" disabled={saveProduct.isPending || uploading}>
                  {saveProduct.isPending || uploading ? 'Salvando...' : 'Salvar produto'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFormOpen(false);
                    setEditing(null);
                    setForm(EMPTY_FORM);
                    setImageFile(null);
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          )}

          {productsQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">Carregando produtos...</p>
          ) : productsQuery.isError ? (
            <p className="text-sm text-destructive">Não foi possível carregar os produtos.</p>
          ) : productsQuery.data?.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <ImagePlus className="mx-auto mb-2 h-6 w-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Esta empresa ainda não possui produtos.</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {productsQuery.data?.map((product) => (
                <article key={product.id} className="flex gap-3 rounded-lg border p-3">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-20 w-20 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-muted">
                      <ImagePlus className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-medium">{product.name}</h3>
                    {product.price !== null && (
                      <p className="text-sm font-semibold text-primary">
                        {formatPrice(product.price)}
                      </p>
                    )}
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {product.description || 'Sem descrição'}
                    </p>
                    <span className="mt-1 inline-block text-xs text-muted-foreground">
                      {product.is_active ? 'Visível no perfil' : 'Oculto'}
                    </span>
                    <div className="mt-2 flex gap-1">
                      <Button type="button" variant="ghost" size="sm" onClick={() => startEditing(product)}>
                        <Pencil className="mr-1 h-3.5 w-3.5" />
                        Editar
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => setDeleting(product)}
                      >
                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                        Excluir
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir produto</AlertDialogTitle>
            <AlertDialogDescription>
              O produto “{deleting?.name}” será removido do catálogo desta empresa.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => deleting && deleteProduct.mutate(deleting)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
