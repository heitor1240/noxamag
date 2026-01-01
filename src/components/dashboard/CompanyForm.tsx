import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Upload, Loader2 } from "lucide-react";
import { Company, CompanyInsert, uploadCompanyImage } from "@/hooks/useCompanies";
import { slugify } from "@/lib/slugify";

const companySchema = z.object({
  title: z.string().min(3, "Nome deve ter no mínimo 3 caracteres").max(100),
  subtitle: z.string().min(3, "Subtítulo deve ter no mínimo 3 caracteres").max(200),
  description: z.string().min(10, "Descrição deve ter no mínimo 10 caracteres").max(2000),
  whatsapp_number: z.string().min(10, "Número inválido").max(20),
  city: z.string().min(2, "Cidade é obrigatória").max(100),
  segment: z.string().min(2, "Segmento é obrigatório").max(100),
  website_url: z.string().url("URL inválida").optional().or(z.literal("")),
  google_review_url: z.string().url("URL inválida").optional().or(z.literal("")),
  rating: z.number().min(1).max(5),
});

type FormData = z.infer<typeof companySchema>;

interface CompanyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  company?: Company | null;
  onSubmit: (data: CompanyInsert) => Promise<void>;
  isLoading: boolean;
}

export function CompanyForm({ open, onOpenChange, company, onSubmit, isLoading }: CompanyFormProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(companySchema),
  });

  // Reset form when company changes or dialog opens
  useEffect(() => {
    if (open) {
      reset({
        title: company?.title || "",
        subtitle: company?.subtitle || "",
        description: company?.description || "",
        whatsapp_number: company?.whatsapp_number || "",
        city: company?.city || "",
        segment: company?.segment || "",
        website_url: company?.website_url || "",
        google_review_url: company?.google_review_url || "",
        rating: company?.rating || 5,
      });
      setImagePreview(company?.image_url || null);
      setImageFile(null);
    }
  }, [open, company, reset]);

  const rating = watch("rating");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = async (data: FormData) => {
    let imageUrl = company?.image_url || "";
    
    if (imageFile) {
      setUploadingImage(true);
      try {
        imageUrl = await uploadCompanyImage(imageFile);
      } catch (error) {
        console.error("Error uploading image:", error);
        return;
      } finally {
        setUploadingImage(false);
      }
    }

    if (!imageUrl && !company) {
      return;
    }

    const slug = company?.slug || slugify(data.title);
    
    await onSubmit({
      title: data.title,
      subtitle: data.subtitle,
      description: data.description,
      whatsapp_number: data.whatsapp_number,
      city: data.city,
      segment: data.segment,
      rating: data.rating,
      image_url: imageUrl,
      slug,
      website_url: data.website_url || null,
      google_review_url: data.google_review_url || null,
    });

    reset();
    setImageFile(null);
    setImagePreview(null);
    onOpenChange(false);
  };

  const handleClose = () => {
    reset();
    setImageFile(null);
    setImagePreview(company?.image_url || null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {company ? "Editar Empresa" : "Nova Empresa"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label>Imagem da Empresa</Label>
            <div className="flex items-center gap-4">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-24 h-24 object-cover rounded-lg"
                />
              ) : (
                <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center">
                  <Upload className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
              <div>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="max-w-[250px]"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  PNG, JPG até 5MB
                </p>
              </div>
            </div>
            {!imagePreview && !company && (
              <p className="text-xs text-destructive">Imagem é obrigatória</p>
            )}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Nome da Empresa</Label>
            <Input
              id="title"
              {...register("title")}
              placeholder="Ex: Desentupidora São Paulo"
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Subtitle */}
          <div className="space-y-2">
            <Label htmlFor="subtitle">Subtítulo</Label>
            <Input
              id="subtitle"
              {...register("subtitle")}
              placeholder="Ex: Especialistas em Desentupimento 24h"
            />
            {errors.subtitle && (
              <p className="text-xs text-destructive">{errors.subtitle.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Descreva os serviços da empresa..."
              rows={4}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* Two columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* City */}
            <div className="space-y-2">
              <Label htmlFor="city">Cidade</Label>
              <Input
                id="city"
                {...register("city")}
                placeholder="Ex: São Paulo"
              />
              {errors.city && (
                <p className="text-xs text-destructive">{errors.city.message}</p>
              )}
            </div>

            {/* Segment */}
            <div className="space-y-2">
              <Label htmlFor="segment">Segmento</Label>
              <Input
                id="segment"
                {...register("segment")}
                placeholder="Ex: Desentupidora"
              />
              {errors.segment && (
                <p className="text-xs text-destructive">{errors.segment.message}</p>
              )}
            </div>
          </div>

          {/* WhatsApp */}
          <div className="space-y-2">
            <Label htmlFor="whatsapp_number">WhatsApp</Label>
            <Input
              id="whatsapp_number"
              {...register("whatsapp_number")}
              placeholder="Ex: 5511999999999"
            />
            {errors.whatsapp_number && (
              <p className="text-xs text-destructive">{errors.whatsapp_number.message}</p>
            )}
          </div>

          {/* Website */}
          <div className="space-y-2">
            <Label htmlFor="website_url">Site (opcional)</Label>
            <Input
              id="website_url"
              {...register("website_url")}
              placeholder="https://exemplo.com"
            />
            {errors.website_url && (
              <p className="text-xs text-destructive">{errors.website_url.message}</p>
            )}
          </div>

          {/* Google Review */}
          <div className="space-y-2">
            <Label htmlFor="google_review_url">Link de Avaliação no Google (opcional)</Label>
            <Input
              id="google_review_url"
              {...register("google_review_url")}
              placeholder="https://g.page/r/..."
            />
            {errors.google_review_url && (
              <p className="text-xs text-destructive">{errors.google_review_url.message}</p>
            )}
          </div>

          {/* Rating */}
          <div className="space-y-2">
            <Label>Avaliação: {rating?.toFixed(1)}</Label>
            <Slider
              value={[rating || 5]}
              onValueChange={([value]) => setValue("rating", value)}
              min={1}
              max={5}
              step={0.1}
              className="w-full"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading || uploadingImage}>
              {(isLoading || uploadingImage) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {company ? "Salvar Alterações" : "Criar Empresa"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
