import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ArrowLeft, Building2, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { useMyCompany, useCreateDemoCompany } from '@/hooks/useMyCompany';
import { uploadCompanyImage } from '@/hooks/useCompanies';
import { toast } from 'sonner';
import { normalizeBrazilianWhatsApp, WHATSAPP_INVALID_MESSAGE } from '@/lib/whatsapp';

const schema = z.object({
  title: z.string().trim().min(2, 'Informe o nome da empresa').max(100),
  segment: z.string().trim().min(2, 'Informe o segmento').max(60),
  city: z.string().trim().min(2, 'Informe a cidade').max(100).optional().or(z.literal('')),
  address: z.string().trim().max(300).optional().or(z.literal('')),
  whatsapp_number: z
    .string()
    .trim()
    .transform((value, ctx) => {
      const normalized = normalizeBrazilianWhatsApp(value);
      if (!normalized) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: WHATSAPP_INVALID_MESSAGE });
        return z.NEVER;
      }
      return normalized;
    }),
  instagram_url: z.string().trim().url('URL inválida').optional().or(z.literal('')),
  google_review_url: z.string().trim().url('URL inválida').optional().or(z.literal('')),
  website_url: z.string().trim().url('URL inválida').optional().or(z.literal('')),
});

export default function CadastroEmpresa() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: myCompany, isLoading } = useMyCompany();
  const createCompany = useCreateDemoCompany();

  const [title, setTitle] = useState('');
  const [segment, setSegment] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [googleReviewUrl, setGoogleReviewUrl] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setPreviewUrl('');
  };

  useEffect(() => {
    if (myCompany) navigate('/painel', { replace: true });
  }, [myCompany, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = schema.safeParse({
      title,
      segment,
      city,
      address,
      whatsapp_number: phone.replace(/\D/g, ''),
      instagram_url: instagramUrl,
      google_review_url: googleReviewUrl,
      website_url: websiteUrl,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        fieldErrors[String(err.path[0])] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsUploading(true);
    try {
      let image_url = '';
      if (imageFile) {
        if (!user) throw new Error('Sessão encerrada. Entre novamente para enviar a imagem.');
        image_url = await uploadCompanyImage(imageFile, user.id);
      }

      await createCompany.mutateAsync({
        title: result.data.title!,
        segment: result.data.segment!,
        whatsapp_number: result.data.whatsapp_number!,
        city: result.data.city || '',
        address: result.data.address || '',
        instagram_url: result.data.instagram_url || '',
        google_review_url: result.data.google_review_url || '',
        website_url: result.data.website_url || '',
        image_url,
        description,
      });

      toast.success('Cadastro enviado para análise. Em até 24h sua empresa será revisada.');
      navigate('/painel', { replace: true });
    } catch (error) {
      console.error(error);
      toast.error('Erro ao processar o cadastro.');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Helmet>
        <title>Cadastre sua empresa | NoxaMag</title>
        <meta
          name="description"
          content="Crie o perfil da sua empresa em versão Demo no NoxaMag em menos de um minuto."
        />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="p-4">
        <Button variant="ghost" onClick={() => navigate('/')} className="text-muted-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Versão Demo gratuita
            </div>
            <h1 className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              Cadastre sua empresa
            </h1>
            <p className="text-muted-foreground text-sm">
              Só precisamos de 3 informações para publicar seu perfil.
            </p>
            {user?.email && (
              <p className="text-xs text-muted-foreground">Conectado como {user.email}</p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Nome da empresa</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Padaria Central"
                disabled={createCompany.isPending || isUploading}
              />
              {errors.title && <p className="text-destructive text-sm">{errors.title}</p>}
            </div>

            <div className="space-y-2">
              <Label>Logo da Empresa (Opcional)</Label>
              <div className="flex items-center gap-4">
                {previewUrl ? (
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden border">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-1 right-1 inline-flex h-7 w-7 items-center justify-center bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center bg-muted/50">
                    <Building2 className="h-8 w-8 text-muted-foreground/50" />
                  </div>
                )}
                <div className="flex-1">
                  <Label
                    htmlFor="logo-upload"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-md cursor-pointer transition-colors text-sm font-medium"
                  >
                    <Upload className="h-4 w-4" />
                    Escolher imagem
                  </Label>
                  <Input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                    disabled={createCompany.isPending || isUploading}
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Recomendado: 400x400px. JPG, PNG ou WEBP.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="segment">Segmento</Label>
              <Input
                id="segment"
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                placeholder="Ex: Alimentação"
                disabled={createCompany.isPending || isUploading}
              />
              {errors.segment && <p className="text-destructive text-sm">{errors.segment}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="city">Cidade</Label>
                <Input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex: Balneário Camboriú"
                  disabled={createCompany.isPending || isUploading}
                />
                {errors.city && <p className="text-destructive text-sm">{errors.city}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone / WhatsApp</Label>
                <Input
                  id="phone"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(47) 99999-0000"
                  disabled={createCompany.isPending || isUploading}
                />
                {errors.whatsapp_number && (
                  <p className="text-destructive text-sm">{errors.whatsapp_number}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Endereço</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Rua das Flores, 123 - Centro"
                disabled={createCompany.isPending || isUploading}
              />
              {errors.address && <p className="text-destructive text-sm">{errors.address}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="websiteUrl">Site / Link do Instagram</Label>
              <Input
                id="websiteUrl"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://www.seusite.com.br"
                disabled={createCompany.isPending || isUploading}
              />
              {errors.website_url && (
                <p className="text-destructive text-sm">{errors.website_url}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="instagramUrl">Instagram</Label>
                <Input
                  id="instagramUrl"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="https://instagram.com/suaempresa"
                  disabled={createCompany.isPending || isUploading}
                />
                {errors.instagram_url && (
                  <p className="text-destructive text-sm">{errors.instagram_url}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="googleReviewUrl">Google Reviews</Label>
                <Input
                  id="googleReviewUrl"
                  value={googleReviewUrl}
                  onChange={(e) => setGoogleReviewUrl(e.target.value)}
                  placeholder="https://maps.google.com/?q=sua+empresa"
                  disabled={createCompany.isPending || isUploading}
                />
                {errors.google_review_url && (
                  <p className="text-destructive text-sm">{errors.google_review_url}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição (Opcional)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Fale um pouco sobre a sua empresa..."
                disabled={createCompany.isPending || isUploading}
                className="resize-none"
                rows={3}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={createCompany.isPending || isUploading}
            >
              {createCompany.isPending || isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando perfil...
                </>
              ) : (
                'Criar empresa Demo'
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
