import { useEffect, useState, type FormEvent } from 'react';
import { Eye, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  useCreateCompanyProduct,
  useDeleteCompanyProduct,
  useMyCompanyProducts,
  useUpdateCompanyProduct,
  type CompanyProduct,
} from '@/hooks/useCompanyProducts';
import { uploadCompanyImage } from '@/hooks/useCompanies';

interface CompanyProductsManagerProps {
  companyId: string;
  ownerId: string;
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

export function CompanyProductsManager({ companyId, ownerId }: CompanyProductsManagerProps) {
  const { data: products = [], isLoading, isError } = useMyCompanyProducts(companyId);
  const createProduct = useCreateCompanyProduct(companyId);
  const updateProduct = useUpdateCompanyProduct(companyId);
  const deleteProduct = useDeleteCompanyProduct(companyId);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<CompanyProduct | null>(null);
  const [productToPreview, setProductToPreview] = useState<CompanyProduct | null>(null);
  const [productToDelete, setProductToDelete] = useState<CompanyProduct | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const isSaving = createProduct.isPending || updateProduct.isPending || isUploadingImage;

  useEffect(() => {
    if (!imageFile) {
      setFilePreview('');
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setFilePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingProduct(null);
    setImageFile(null);
    setFormOpen(false);
  };

  const startEditing = (product: CompanyProduct) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price === null ? '' : String(product.price),
      imageUrl: product.image_url || '',
      isActive: product.is_active,
    });
    setImageFile(null);
    setFormOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedPrice = form.price.trim() ? Number(form.price.replace(',', '.')) : null;
    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
      toast.error('Informe um preço válido ou deixe o campo vazio.');
      return;
    }

    try {
      let imageUrl = form.imageUrl || null;
      if (imageFile) {
        setIsUploadingImage(true);
        try {
          imageUrl = await uploadCompanyImage(imageFile, ownerId);
        } finally {
          setIsUploadingImage(false);
        }
      }

      const input = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: parsedPrice,
        image_url: imageUrl,
        is_active: form.isActive,
      };

      if (editingProduct) {
        await updateProduct.mutateAsync({ id: editingProduct.id, ...input });
      } else {
        await createProduct.mutateAsync(input);
      }

      resetForm();
    } catch (error) {
      if (error instanceof Error) toast.error(error.message);
      else toast.error('Não foi possível salvar o produto.');
    }
  };

  const handleDelete = () => {
    if (!productToDelete) return;
    deleteProduct.mutate(productToDelete.id, {
      onSuccess: () => setProductToDelete(null),
    });
  };

  return (
    <section className="space-y-5 rounded-2xl border border-border p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Produtos</h2>
          <p className="text-sm text-muted-foreground">
            Adicione quantos produtos quiser para exibir no perfil público.
          </p>
        </div>
        {!formOpen && (
          <Button type="button" onClick={() => setFormOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Adicionar produto
          </Button>
        )}
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-medium">{editingProduct ? 'Editar produto' : 'Novo produto'}</h3>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={resetForm}
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="product-name">Nome do produto</Label>
            <Input
              id="product-name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              maxLength={120}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="product-description">Descrição</Label>
            <Textarea
              id="product-description"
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
              <Label htmlFor="product-price">Preço (opcional)</Label>
              <Input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  setForm((current) => ({ ...current, price: event.target.value }))
                }
                placeholder="Ex.: 29.90"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-image">Foto (opcional)</Label>
              <Input
                id="product-image"
                type="file"
                accept="image/*"
                onChange={(event) => setImageFile(event.target.files?.[0] || null)}
              />
            </div>
          </div>

          {(filePreview || form.imageUrl) && (
            <div className="flex items-center gap-3">
              <img
                src={filePreview || form.imageUrl}
                alt="Prévia do produto"
                className="h-20 w-20 rounded-lg border object-cover"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setImageFile(null);
                  setForm((current) => ({ ...current, imageUrl: '' }));
                }}
              >
                Remover foto
              </Button>
            </div>
          )}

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

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Salvando...' : editingProduct ? 'Salvar produto' : 'Adicionar produto'}
            </Button>
            <Button type="button" variant="outline" onClick={resetForm} disabled={isSaving}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      {isError && (
        <Alert variant="destructive">
          <AlertDescription>Não foi possível carregar os produtos da empresa.</AlertDescription>
        </Alert>
      )}

      {isError ? null : isLoading ? (
        <p className="text-sm text-muted-foreground">Carregando produtos...</p>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <ImagePlus className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Ainda não há produtos. Adicione o primeiro para exibi-lo no perfil.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {products.length}{' '}
            {products.length === 1 ? 'produto cadastrado' : 'produtos cadastrados'}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {products.map((product) => (
              <article key={product.id} className="flex gap-3 rounded-xl border border-border p-3">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-20 w-20 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <ImagePlus className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-medium">{product.name}</h3>
                      {product.price !== null && (
                        <p className="text-sm font-semibold text-primary">
                          {formatPrice(product.price)}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                        product.is_active
                          ? 'bg-green-500/10 text-green-700 dark:text-green-300'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {product.is_active ? 'Visível' : 'Oculto'}
                    </span>
                  </div>
                  {product.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {product.description}
                    </p>
                  )}
                  <div className="mt-2 flex gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setProductToPreview(product)}
                    >
                      <Eye className="mr-1 h-3.5 w-3.5" />
                      Visualizar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => startEditing(product)}
                    >
                      <Pencil className="mr-1 h-3.5 w-3.5" />
                      Editar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setProductToDelete(product)}
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                      Excluir
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <Dialog
        open={Boolean(productToPreview)}
        onOpenChange={(open) => {
          if (!open) setProductToPreview(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {productToPreview && (
            <>
              <DialogHeader>
                <DialogTitle className="pr-6 text-left text-xl">
                  {productToPreview.name}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Prévia do produto {productToPreview.name}
                </DialogDescription>
              </DialogHeader>
              {productToPreview.image_url && (
                <img
                  src={productToPreview.image_url}
                  alt={productToPreview.name}
                  className="max-h-[55vh] w-full rounded-lg bg-muted object-contain"
                />
              )}
              {productToPreview.description && (
                <p className="whitespace-pre-line text-sm text-muted-foreground">
                  {productToPreview.description}
                </p>
              )}
              {productToPreview.price !== null && (
                <p className="text-lg font-semibold text-primary">
                  {formatPrice(productToPreview.price)}
                </p>
              )}
              {!productToPreview.is_active && (
                <p className="text-sm text-muted-foreground">
                  Este produto está oculto do perfil público.
                </p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(productToDelete)}
        onOpenChange={(open) => {
          if (!open) setProductToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir produto?</AlertDialogTitle>
            <AlertDialogDescription>
              {productToDelete?.name} será removido permanentemente do catálogo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                handleDelete();
              }}
              disabled={deleteProduct.isPending}
            >
              {deleteProduct.isPending ? 'Excluindo...' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
