import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Upload, Loader2, Plus, X, MapPin, Search } from 'lucide-react';
import {
  Company,
  CompanyInsert,
  uploadCompanyImage,
  BusinessHours,
  SocialMedia,
  DayHours,
} from '@/hooks/useCompanies';
import { slugify } from '@/lib/slugify';
import {
  isValidBrazilianWhatsApp,
  normalizeBrazilianWhatsApp,
  WHATSAPP_INVALID_MESSAGE,
} from '@/lib/whatsapp';
import { CityAutocomplete } from './CityAutocomplete';
import { Badge } from '@/components/ui/badge';

const synonymsMap: Record<string, string[]> = {
  dentista: ['odontologia', 'clinica odontologica', 'ortodontia', 'implante dentario'],
  restaurante: ['gastronomia', 'lanchonete', 'comida caseira', 'self service'],
  mecanico: ['oficina mecanica', 'auto mecanica', 'mecanica automotiva', 'auto eletrica'],
  'salao de beleza': ['cabeleireiro', 'barbearia', 'estetica', 'manicure', 'pedicure'],
  desentupidora: ['hidraulica', 'encanador', 'desentupimento', 'vazamento'],
  'moveis planejados': ['marcenaria', 'moveis sob medida', 'planejados', 'closet planejado'],
};

const companySchema = z.object({
  title: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres').max(100),
  subtitle: z.string().min(3, 'Subtítulo deve ter no mínimo 3 caracteres').max(200),
  description: z.string().min(10, 'Descrição deve ter no mínimo 10 caracteres').max(2000),
  whatsapp_number: z.string().refine(isValidBrazilianWhatsApp, WHATSAPP_INVALID_MESSAGE),
  city: z.string().min(2, 'Cidade é obrigatória').max(100),
  segment: z.string().min(2, 'Segmento é obrigatório').max(100),
  subcategory: z.string().max(100).optional().or(z.literal('')),
  website_url: z.string().url('URL inválida').optional().or(z.literal('')),
  google_review_url: z.string().url('URL inválida').optional().or(z.literal('')),
  address: z.string().max(300).optional().or(z.literal('')),
  rating: z.number().min(1).max(5),
  google_rating: z.string().optional(),
  google_review_count: z.string().optional(),
  facebook: z.string().url('URL inválida').optional().or(z.literal('')),
  instagram: z.string().url('URL inválida').optional().or(z.literal('')),
  linkedin: z.string().url('URL inválida').optional().or(z.literal('')),
  youtube: z.string().url('URL inválida').optional().or(z.literal('')),
  tiktok: z.string().url('URL inválida').optional().or(z.literal('')),
  pinterest: z.string().url('URL inválida').optional().or(z.literal('')),
});

type FormData = z.infer<typeof companySchema>;

interface CompanyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  company?: Company | null;
  onSubmit: (data: CompanyInsert) => Promise<void>;
  isLoading: boolean;
}

const dayNames: Record<string, string> = {
  monday: 'Segunda',
  tuesday: 'Terça',
  wednesday: 'Quarta',
  thursday: 'Quinta',
  friday: 'Sexta',
  saturday: 'Sábado',
  sunday: 'Domingo',
};

export function CompanyForm({
  open,
  onOpenChange,
  company,
  onSubmit,
  isLoading,
}: CompanyFormProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [businessHours, setBusinessHours] = useState<BusinessHours>({});
  const [keywords, setKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState('');
  const [cities, setCities] = useState<string[]>([]);
  const [newCity, setNewCity] = useState('');
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [newSubcategory, setNewSubcategory] = useState('');
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [isGeocodingLoading, setIsGeocodingLoading] = useState(false);
  const [geocodingStatus, setGeocodingStatus] = useState<'' | 'success' | 'not_found' | 'error'>(
    '',
  );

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
        title: company?.title || '',
        subtitle: company?.subtitle || '',
        description: company?.description || '',
        whatsapp_number: company?.whatsapp_number || '',
        city: company?.city || '',
        segment: company?.segment || '',
        subcategory: company?.subcategory || '',
        website_url: company?.website_url || '',
        google_review_url: company?.google_review_url || '',
        address: company?.address || '',
        rating: company?.rating || 5,
        google_rating: company?.google_rating?.toString() || '',
        google_review_count: company?.google_review_count?.toString() || '',
        facebook: company?.social_media?.facebook || '',
        instagram: company?.social_media?.instagram || '',
        linkedin: company?.social_media?.linkedin || '',
        youtube: company?.social_media?.youtube || '',
        tiktok: company?.social_media?.tiktok || '',
        pinterest: company?.social_media?.pinterest || '',
      });
      setImagePreview(company?.image_url || null);
      setImageFile(null);
      setBusinessHours(company?.business_hours || {});
      setKeywords(company?.keywords || []);
      setCities(company?.cities || []);
      setSubcategories(company?.subcategories || []);
      setLatitude(company?.latitude?.toString() || '');
      setLongitude(company?.longitude?.toString() || '');
    }
  }, [open, company, reset]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAddKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setKeywords(keywords.filter((k) => k !== keyword));
  };

  const handleAddCity = () => {
    if (newCity.trim() && !cities.includes(newCity.trim())) {
      setCities([...cities, newCity.trim()]);
      setNewCity('');
    }
  };

  const handleRemoveCity = (city: string) => {
    setCities(cities.filter((c) => c !== city));
  };

  const handleAddSubcategory = () => {
    if (newSubcategory.trim() && !subcategories.includes(newSubcategory.trim())) {
      setSubcategories([...subcategories, newSubcategory.trim()]);
      setNewSubcategory('');
    }
  };

  const handleRemoveSubcategory = (subcategory: string) => {
    setSubcategories(subcategories.filter((s) => s !== subcategory));
  };

  const handleBusinessHourChange = (day: string, field: 'open' | 'close', value: string) => {
    setBusinessHours((prev) => {
      const currentDay = prev[day] || { open: '08:00', close: '18:00' };
      return {
        ...prev,
        [day]: { ...currentDay, [field]: value, is24h: false },
      };
    });
  };

  const handleDayToggle = (day: string, enabled: boolean) => {
    setBusinessHours((prev) => ({
      ...prev,
      [day]: enabled ? { open: '08:00', close: '18:00' } : null,
    }));
  };

  const handleDay24hToggle = (day: string, is24h: boolean) => {
    setBusinessHours((prev) => {
      const currentDay = prev[day] || { open: '08:00', close: '18:00' };
      return {
        ...prev,
        [day]: { ...currentDay, is24h },
      };
    });
  };

  const handleFormSubmit = async (data: FormData) => {
    let imageUrl = company?.image_url || '';

    if (imageFile) {
      setUploadingImage(true);
      try {
        imageUrl = await uploadCompanyImage(imageFile);
      } catch (error) {
        console.error('Error uploading image:', error);
        return;
      } finally {
        setUploadingImage(false);
      }
    }

    if (!imageUrl && !company) {
      return;
    }

    const slug = company?.slug || slugify(data.title);

    const socialMedia: SocialMedia = {};
    if (data.facebook) socialMedia.facebook = data.facebook;
    if (data.instagram) socialMedia.instagram = data.instagram;
    if (data.linkedin) socialMedia.linkedin = data.linkedin;
    if (data.youtube) socialMedia.youtube = data.youtube;
    if (data.tiktok) socialMedia.tiktok = data.tiktok;
    if (data.pinterest) socialMedia.pinterest = data.pinterest;

    await onSubmit({
      title: data.title,
      subtitle: data.subtitle,
      description: data.description,
      whatsapp_number: normalizeBrazilianWhatsApp(data.whatsapp_number) ?? data.whatsapp_number,
      city: data.city,
      cities: cities.length > 0 ? cities : data.city ? [data.city] : [],
      segment: data.segment,
      subcategory: data.subcategory || null,
      subcategories,
      rating: data.rating,
      google_rating: data.google_rating?.trim()
        ? Number(data.google_rating.replace(',', '.'))
        : null,
      google_review_count: data.google_review_count?.trim()
        ? Number(data.google_review_count)
        : null,
      google_rating_updated_at: data.google_rating?.trim() ? new Date().toISOString() : null,
      image_url: imageUrl,
      slug,
      website_url: data.website_url || null,
      google_review_url: data.google_review_url || null,
      address: data.address || null,
      business_hours: businessHours,
      social_media: socialMedia,
      is_active: company?.is_active ?? true,
      is_24h: false, // Deprecated - now per day
      keywords,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
    });

    reset();
    setImageFile(null);
    setImagePreview(null);
    setBusinessHours({});
    setKeywords([]);
    setCities([]);
    setSubcategories([]);
    setLatitude('');
    setLongitude('');
    onOpenChange(false);
  };

  const handleClose = () => {
    reset();
    setImageFile(null);
    setImagePreview(company?.image_url || null);
    setBusinessHours({});
    setKeywords([]);
    setCities([]);
    setSubcategories([]);
    setLatitude('');
    setLongitude('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{company ? 'Editar Empresa' : 'Nova Empresa'}</DialogTitle>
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
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG até 5MB</p>
              </div>
            </div>
            {!imagePreview && !company && (
              <p className="text-xs text-destructive">Imagem é obrigatória</p>
            )}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Nome da Empresa</Label>
            <Input id="title" {...register('title')} placeholder="Ex: Desentupidora São Paulo" />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          {/* Subtitle */}
          <div className="space-y-2">
            <Label htmlFor="subtitle">Subtítulo</Label>
            <Input
              id="subtitle"
              {...register('subtitle')}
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
              {...register('description')}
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
              <Label htmlFor="city">Cidade Principal</Label>
              <CityAutocomplete
                id="city"
                value={watch('city') || ''}
                onChange={(value) => setValue('city', value, { shouldValidate: true })}
                placeholder="Ex: Campo Mourão"
              />
              {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
            </div>

            {/* Segment */}
            <div className="space-y-2">
              <Label htmlFor="segment">Segmento</Label>
              <Input id="segment" {...register('segment')} placeholder="Ex: Desentupidora" />
              {errors.segment && (
                <p className="text-xs text-destructive">{errors.segment.message}</p>
              )}
            </div>
          </div>

          {/* Additional Cities */}
          <div className="space-y-2">
            <Label>Cidades de Atuação (múltiplas)</Label>
            <div className="flex gap-2">
              <div className="flex-1">
                <CityAutocomplete
                  value={newCity}
                  onChange={setNewCity}
                  placeholder="Ex: Peabiru"
                  onSelect={(city) => {
                    if (!cities.includes(city.name)) setCities([...cities, city.name]);
                    setNewCity('');
                  }}
                />
              </div>
              <Button type="button" variant="outline" onClick={handleAddCity}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {cities.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {cities.map((city) => (
                  <Badge key={city} variant="secondary" className="gap-1">
                    {city}
                    <button
                      type="button"
                      onClick={() => handleRemoveCity(city)}
                      className="inline-flex items-center justify-center hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Subcategory */}
          <div className="space-y-2">
            <Label htmlFor="subcategory">Subcategoria Principal (opcional)</Label>
            <Input id="subcategory" {...register('subcategory')} placeholder="Ex: Pet Shop" />
            {errors.subcategory && (
              <p className="text-xs text-destructive">{errors.subcategory.message}</p>
            )}
          </div>

          {/* Additional Subcategories */}
          <div className="space-y-2">
            <Label>Subcategorias Adicionais (para SEO)</Label>
            <div className="flex gap-2">
              <Input
                value={newSubcategory}
                onChange={(e) => setNewSubcategory(e.target.value)}
                placeholder="Ex: Banho e Tosa, Clínica Veterinária"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubcategory();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={handleAddSubcategory}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Apenas 3 serão exibidas, mas todas ajudam no SEO
            </p>
            {subcategories.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {subcategories.map((sub, idx) => (
                  <Badge key={sub} variant={idx < 3 ? 'secondary' : 'outline'} className="gap-1">
                    {sub}
                    {idx >= 3 && <span className="text-xs">(oculta)</span>}
                    <button
                      type="button"
                      onClick={() => handleRemoveSubcategory(sub)}
                      className="inline-flex items-center justify-center hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* WhatsApp */}
          <div className="space-y-2">
            <Label htmlFor="whatsapp_number">WhatsApp</Label>
            <Input
              id="whatsapp_number"
              {...register('whatsapp_number')}
              placeholder="Ex: 5511999999999"
            />
            {errors.whatsapp_number && (
              <p className="text-xs text-destructive">{errors.whatsapp_number.message}</p>
            )}
          </div>

          {/* Address */}
          <div className="space-y-2">
            <Label htmlFor="address">Endereço (para "Como Chegar")</Label>
            <Input
              id="address"
              {...register('address')}
              placeholder="Ex: Rua das Flores, 123 - Centro, São Paulo"
            />
            {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
          </div>

          {/* Coordinates */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <Label>Localização no Mapa</Label>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={async () => {
                  const address = watch('address');
                  if (!address) {
                    return;
                  }
                  setIsGeocodingLoading(true);
                  setGeocodingStatus('');
                  try {
                    // Build progressively simpler address variants for better geocoding
                    const simplifyAddress = (addr: string): string[] => {
                      const variants: string[] = [];
                      // Original address
                      variants.push(addr);
                      // Remove CEP (Brazilian zip code pattern)
                      let simplified = addr
                        .replace(/\d{5}-?\d{3}/g, '')
                        .trim()
                        .replace(/,\s*$/, '');
                      if (simplified !== addr) variants.push(simplified);
                      // Remove "N." or "Nº" prefix before numbers
                      simplified = simplified.replace(/\bN[º.]?\s*/gi, '').trim();
                      if (!variants.includes(simplified)) variants.push(simplified);
                      // Remove content after " - " (neighborhood info)
                      const dashIdx = simplified.indexOf(' - ');
                      if (dashIdx > 0) {
                        const withoutNeighborhood = simplified.substring(0, dashIdx).trim();
                        variants.push(withoutNeighborhood);
                      }
                      return variants;
                    };

                    const variants = simplifyAddress(address);
                    let found = false;

                    for (const variant of variants) {
                      const response = await fetch(
                        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(variant)}&limit=1&countrycodes=br`,
                        {
                          headers: {
                            'User-Agent': 'NoxaApp/1.0',
                          },
                        },
                      );
                      const data = await response.json();
                      if (data && data.length > 0) {
                        setLatitude(data[0].lat);
                        setLongitude(data[0].lon);
                        setGeocodingStatus('success');
                        found = true;
                        break;
                      }
                    }

                    if (!found) {
                      setGeocodingStatus('not_found');
                    }
                  } catch (error) {
                    console.error('Erro ao buscar coordenadas:', error);
                    setGeocodingStatus('error');
                  } finally {
                    setIsGeocodingLoading(false);
                  }
                }}
                disabled={isGeocodingLoading || !watch('address')}
              >
                {isGeocodingLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Search className="h-4 w-4 mr-2" />
                )}
                Buscar do Endereço
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude" className="text-sm text-muted-foreground">
                  Latitude
                </Label>
                <Input
                  id="latitude"
                  type="text"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="Ex: -23.5505"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="longitude" className="text-sm text-muted-foreground">
                  Longitude
                </Label>
                <Input
                  id="longitude"
                  type="text"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="Ex: -46.6333"
                />
              </div>
            </div>
            {geocodingStatus === 'success' && latitude && longitude && (
              <p className="text-xs text-primary">
                ✓ Coordenadas encontradas - o mapa será exibido na página da empresa
              </p>
            )}
            {geocodingStatus === 'not_found' && (
              <p className="text-xs text-destructive">
                ✗ Endereço não encontrado. Tente simplificar o endereço ou insira as coordenadas
                manualmente.
              </p>
            )}
            {geocodingStatus === 'error' && (
              <p className="text-xs text-destructive">
                ✗ Erro ao buscar coordenadas. Tente novamente.
              </p>
            )}
            {!geocodingStatus && latitude && longitude && (
              <p className="text-xs text-primary">
                ✓ Coordenadas definidas - o mapa será exibido na página da empresa
              </p>
            )}
          </div>

          {/* Website */}
          <div className="space-y-2">
            <Label htmlFor="website_url">Site (opcional)</Label>
            <Input
              id="website_url"
              {...register('website_url')}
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
              {...register('google_review_url')}
              placeholder="https://g.page/r/..."
            />
            {errors.google_review_url && (
              <p className="text-xs text-destructive">{errors.google_review_url.message}</p>
            )}
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <Label>Redes Sociais (opcional)</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="facebook" className="text-sm text-muted-foreground">
                  Facebook
                </Label>
                <Input
                  id="facebook"
                  {...register('facebook')}
                  placeholder="https://facebook.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="instagram" className="text-sm text-muted-foreground">
                  Instagram
                </Label>
                <Input
                  id="instagram"
                  {...register('instagram')}
                  placeholder="https://instagram.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedin" className="text-sm text-muted-foreground">
                  LinkedIn
                </Label>
                <Input
                  id="linkedin"
                  {...register('linkedin')}
                  placeholder="https://linkedin.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="youtube" className="text-sm text-muted-foreground">
                  YouTube
                </Label>
                <Input
                  id="youtube"
                  {...register('youtube')}
                  placeholder="https://youtube.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tiktok" className="text-sm text-muted-foreground">
                  TikTok
                </Label>
                <Input id="tiktok" {...register('tiktok')} placeholder="https://tiktok.com/..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pinterest" className="text-sm text-muted-foreground">
                  Pinterest
                </Label>
                <Input
                  id="pinterest"
                  {...register('pinterest')}
                  placeholder="https://pinterest.com/..."
                />
              </div>
            </div>
          </div>

          {/* Business Hours */}
          <div className="space-y-4">
            <Label>Horário de Funcionamento</Label>
            <div className="space-y-3">
              {Object.entries(dayNames).map(([day, name]) => {
                const dayHours = businessHours[day];
                const isEnabled = dayHours !== null && dayHours !== undefined;
                const is24h = dayHours?.is24h || false;

                return (
                  <div key={day} className="space-y-2 p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={isEnabled}
                          onCheckedChange={(checked) => handleDayToggle(day, checked)}
                        />
                        <span className="font-medium">{name}</span>
                      </div>
                      {isEnabled && (
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={is24h}
                            onCheckedChange={(checked) => handleDay24hToggle(day, checked)}
                          />
                          <span className="text-sm text-muted-foreground">24h</span>
                        </div>
                      )}
                    </div>
                    {isEnabled && !is24h && (
                      <div className="flex items-center gap-2 pl-10">
                        <Input
                          type="time"
                          value={dayHours?.open || '08:00'}
                          onChange={(e) => handleBusinessHourChange(day, 'open', e.target.value)}
                          className="w-28"
                        />
                        <span className="text-muted-foreground">às</span>
                        <Input
                          type="time"
                          value={dayHours?.close || '18:00'}
                          onChange={(e) => handleBusinessHourChange(day, 'close', e.target.value)}
                          className="w-28"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Keywords */}
          <div className="space-y-2">
            <Label>Palavras-chave (SEO)</Label>
            <div className="flex gap-2">
              <Input
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                placeholder="Ex: desentupidora 24h"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddKeyword();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={handleAddKeyword}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {keywords.map((keyword) => (
                  <Badge key={keyword} variant="secondary" className="gap-1">
                    {keyword}
                    <button
                      type="button"
                      onClick={() => handleRemoveKeyword(keyword)}
                      className="inline-flex items-center justify-center hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            <div className="mt-3 p-3 border border-border rounded-lg bg-muted/40">
              <div className="text-sm font-medium mb-2">Sugestões rápidas</div>
              <div className="flex flex-wrap gap-2">
                {(() => {
                  const seg = watch('segment') || '';
                  const cty = watch('city') || '';
                  const norm = (s: string) =>
                    s
                      .normalize('NFD')
                      .replace(/[\u0300-\u036f]/g, '')
                      .toLowerCase()
                      .trim();
                  const syns = synonymsMap[norm(seg)] || [];
                  const base = Array.from(
                    new Set([seg, ...subcategories, ...syns].filter(Boolean).map((s) => s.trim())),
                  );
                  const pool: string[] = [];
                  base.slice(0, 8).forEach((term) => {
                    pool.push(
                      term,
                      `${term} ${cty}`.trim(),
                      `${term} 24 horas`,
                      `${term} whatsapp`,
                      `${term} telefone`,
                      `melhor ${term} ${cty}`.trim(),
                      `${term} perto de mim`,
                    );
                  });
                  const suggestions = Array.from(new Set(pool.filter(Boolean))).filter(
                    (s) => s && !keywords.includes(s),
                  );
                  return suggestions.slice(0, 12).map((s) => (
                    <Button
                      key={s}
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setKeywords([...keywords, s])}
                    >
                      + {s}
                    </Button>
                  ));
                })()}
              </div>
            </div>
          </div>

          {/* Avaliação real do Google: copiar do perfil, nunca inventar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="google_rating">Nota real no Google (0 a 5)</Label>
              <Input
                id="google_rating"
                inputMode="decimal"
                {...register('google_rating')}
                placeholder="Ex.: 4,8 — vazio se não tiver"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="google_review_count">Quantidade de avaliações no Google</Label>
              <Input
                id="google_review_count"
                type="number"
                min="0"
                step="1"
                {...register('google_review_count')}
                placeholder="Ex.: 37"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading || uploadingImage}>
              {(isLoading || uploadingImage) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {company ? 'Salvar Alterações' : 'Criar Empresa'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
