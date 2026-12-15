import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Film, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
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
import { Input } from '@/components/ui/input';
import { useUpdateMyCompany } from '@/hooks/useMyCompany';
import { deleteCompanyGalleryImage, uploadCompanyGalleryImage } from '@/hooks/useCompanies';
import {
  COMPANY_GALLERY_IMAGE_TYPES,
  MAX_COMPANY_GALLERY_IMAGE_SIZE,
  MAX_COMPANY_GALLERY_ITEMS,
  getCompanyGalleryVideoEmbedUrl,
  type CompanyGalleryItem,
} from '@/lib/companyGallery';

interface CompanyGalleryManagerProps {
  companyId: string;
  galleryItems: CompanyGalleryItem[];
}

export function CompanyGalleryManager({ companyId, galleryItems }: CompanyGalleryManagerProps) {
  const updateCompany = useUpdateMyCompany();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [itemToDelete, setItemToDelete] = useState<CompanyGalleryItem | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const isBusy = updateCompany.isPending || isUploading;
  const canAddItems = galleryItems.length + selectedFiles.length < MAX_COMPANY_GALLERY_ITEMS;
  const videoEmbedUrl = getCompanyGalleryVideoEmbedUrl(videoUrl.trim());

  const handleFileSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = '';

    if (galleryItems.length + selectedFiles.length + files.length > MAX_COMPANY_GALLERY_ITEMS) {
      toast.error(`A galeria permite até ${MAX_COMPANY_GALLERY_ITEMS} itens.`);
      return;
    }

    const invalidFile = files.find(
      (file) =>
        !COMPANY_GALLERY_IMAGE_TYPES.some((type) => type === file.type) ||
        file.size > MAX_COMPANY_GALLERY_IMAGE_SIZE,
    );
    if (invalidFile) {
      toast.error('Use fotos JPG, PNG ou WEBP com no máximo 5 MB cada.');
      return;
    }

    setSelectedFiles((current) => [...current, ...files]);
  };

  const uploadSelectedPhotos = async () => {
    const uploadedItems: CompanyGalleryItem[] = [];
    let updateStarted = false;
    setIsUploading(true);

    try {
      for (const file of selectedFiles) {
        const url = await uploadCompanyGalleryImage(file, companyId);
        uploadedItems.push({ id: crypto.randomUUID(), type: 'image', url });
      }

      updateStarted = true;
      await updateCompany.mutateAsync({
        gallery_items: [...galleryItems, ...uploadedItems],
      });
      setSelectedFiles([]);
    } catch (error) {
      const cleanupResults = await Promise.allSettled(
        uploadedItems.map((item) => deleteCompanyGalleryImage(item.url, companyId)),
      );
      if (cleanupResults.some((result) => result.status === 'rejected')) {
        toast.error('Não foi possível remover todas as fotos temporárias do armazenamento.');
      }
      if (!updateStarted) {
        toast.error(error instanceof Error ? error.message : 'Não foi possível enviar as fotos.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddVideo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedUrl = videoUrl.trim();
    if (!getCompanyGalleryVideoEmbedUrl(normalizedUrl)) {
      toast.error('Use um link válido do YouTube ou Vimeo.');
      return;
    }
    if (galleryItems.length >= MAX_COMPANY_GALLERY_ITEMS) {
      toast.error(`A galeria permite até ${MAX_COMPANY_GALLERY_ITEMS} itens.`);
      return;
    }

    updateCompany.mutate(
      {
        gallery_items: [
          ...galleryItems,
          { id: crypto.randomUUID(), type: 'video', url: normalizedUrl },
        ],
      },
      { onSuccess: () => setVideoUrl('') },
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= galleryItems.length) return;

    const nextItems = [...galleryItems];
    [nextItems[index], nextItems[nextIndex]] = [nextItems[nextIndex], nextItems[index]];
    updateCompany.mutate({ gallery_items: nextItems });
  };

  const handleDelete = () => {
    if (!itemToDelete) return;

    updateCompany.mutate(
      {
        gallery_items: galleryItems.filter((item) => item.id !== itemToDelete.id),
      },
      {
        onSuccess: async () => {
          if (itemToDelete.type === 'image') {
            try {
              await deleteCompanyGalleryImage(itemToDelete.url, companyId);
            } catch (error) {
              toast.error(
                error instanceof Error
                  ? `O item saiu da galeria, mas a foto não foi removida do armazenamento: ${error.message}`
                  : 'O item saiu da galeria, mas a foto não foi removida do armazenamento.',
              );
            }
          }
          setItemToDelete(null);
        },
      },
    );
  };

  return (
    <section className="space-y-5 rounded-2xl border border-border p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Galeria do perfil</h2>
          <p className="text-sm text-muted-foreground">
            Mostre o ambiente e o trabalho da empresa com fotos e vídeos.
          </p>
        </div>
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {galleryItems.length}/{MAX_COMPANY_GALLERY_ITEMS} itens
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 font-medium">
            <ImagePlus className="h-4 w-4 text-primary" />
            Adicionar fotos
          </div>
          <Input
            type="file"
            accept={COMPANY_GALLERY_IMAGE_TYPES.join(',')}
            multiple
            onChange={handleFileSelection}
            disabled={isBusy || !canAddItems}
            aria-label="Selecionar fotos para a galeria"
          />
          <p className="text-xs text-muted-foreground">JPG, PNG ou WEBP; até 5 MB por foto.</p>
          {selectedFiles.length > 0 && (
            <div className="space-y-2">
              <ul className="space-y-1 text-xs text-muted-foreground">
                {selectedFiles.map((file, index) => (
                  <li key={`${file.name}-${index}`} className="truncate">
                    {file.name}
                  </li>
                ))}
              </ul>
              <Button
                type="button"
                size="sm"
                onClick={uploadSelectedPhotos}
                disabled={isBusy}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                {isUploading ? 'Enviando fotos...' : 'Enviar fotos'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setSelectedFiles([])}
                disabled={isBusy}
              >
                Limpar seleção
              </Button>
            </div>
          )}
        </div>

        <form onSubmit={handleAddVideo} className="space-y-3 rounded-xl border border-border p-4">
          <div className="flex items-center gap-2 font-medium">
            <Film className="h-4 w-4 text-primary" />
            Adicionar vídeo
          </div>
          <Input
            type="url"
            value={videoUrl}
            onChange={(event) => setVideoUrl(event.target.value)}
            placeholder="https://youtu.be/..."
            aria-label="Link de vídeo do YouTube ou Vimeo"
            disabled={isBusy || !canAddItems}
          />
          <p className="text-xs text-muted-foreground">
            Cole um link público do YouTube ou Vimeo; o vídeo será incorporado no perfil.
          </p>
          <Button type="submit" size="sm" disabled={isBusy || !videoEmbedUrl || !canAddItems}>
            Adicionar vídeo
          </Button>
        </form>
      </div>

      {galleryItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <ImagePlus className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            A galeria ainda está vazia. Adicione fotos ou um vídeo para começar.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {galleryItems.map((item, index) => (
            <article key={item.id} className="overflow-hidden rounded-xl border border-border">
              {item.type === 'image' ? (
                <img
                  src={item.url}
                  alt={`Item ${index + 1} da galeria`}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex aspect-[4/3] flex-col items-center justify-center gap-2 bg-muted text-sm text-muted-foreground"
                >
                  <Film className="h-8 w-8 text-primary" />
                  Assistir vídeo
                </a>
              )}
              <div className="flex items-center justify-between gap-1 p-2">
                <span className="text-xs text-muted-foreground">
                  {item.type === 'image' ? 'Foto' : 'Vídeo'} {index + 1}
                </span>
                <div className="flex">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label={`Mover item ${index + 1} para cima`}
                    onClick={() => moveItem(index, -1)}
                    disabled={isBusy || index === 0}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label={`Mover item ${index + 1} para baixo`}
                    onClick={() => moveItem(index, 1)}
                    disabled={isBusy || index === galleryItems.length - 1}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    aria-label={`Remover item ${index + 1}`}
                    onClick={() => setItemToDelete(item)}
                    disabled={isBusy}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <AlertDialog
        open={Boolean(itemToDelete)}
        onOpenChange={(open) => {
          if (!open) setItemToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover item da galeria?</AlertDialogTitle>
            <AlertDialogDescription>
              {itemToDelete?.type === 'image'
                ? 'A foto será removida do perfil e do armazenamento.'
                : 'O vídeo será removido do perfil.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                handleDelete();
              }}
              disabled={updateCompany.isPending}
            >
              {updateCompany.isPending ? 'Removendo...' : 'Remover'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
