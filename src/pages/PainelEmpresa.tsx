import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Building2,
  Crown,
  Download,
  Images,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  PackagePlus,
  Plug,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { useMyCompany, useUpdateMyCompany } from '@/hooks/useMyCompany';
import { PremiumCompanyEditor } from '@/components/dashboard/PremiumCompanyEditor';
import { CompanyProductsManager } from '@/components/dashboard/CompanyProductsManager';
import { CompanyFaqManager } from '@/components/dashboard/CompanyFaqManager';
import { CompanyProfileCustomizer } from '@/components/dashboard/CompanyProfileCustomizer';
import { CityAutocomplete } from '@/components/dashboard/CityAutocomplete';
import { CompanyMonthlyReport } from '@/components/dashboard/CompanyMonthlyReport';
import { CompanyGalleryManager } from '@/components/dashboard/CompanyGalleryManager';
import { SubscribeButtons, SubscriptionCard } from '@/components/dashboard/SubscriptionCard';
import { getUpgradeUrl } from '@/config/demo';
import { normalizeBrazilianWhatsApp, WHATSAPP_INVALID_MESSAGE } from '@/lib/whatsapp';
import { generateCompanyUrl } from '@/lib/slugify';
import { uploadCompanyImage } from '@/hooks/useCompanies';
import { normalizeCompanyGalleryItems } from '@/lib/companyGallery';
import type { Json } from '@/integrations/supabase/types';
import { toast } from 'sonner';

function getSocialMediaUrls(value: Json | null | undefined): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  );
}

const LOCKED_FEATURES = [
  { icon: BarChart3, title: 'Relatórios avançados', desc: 'Visitas, cliques e origem dos leads.' },
  {
    icon: PackagePlus,
    title: 'Catálogo de produtos',
    desc: 'Adicione produtos sem limite de quantidade.',
  },
  {
    icon: Images,
    title: 'Galeria de fotos e vídeos',
    desc: 'Mostre o espaço e o ambiente da empresa.',
  },
  { icon: Download, title: 'Exportação de dados', desc: 'Baixe seus contatos em CSV.' },
  { icon: Plug, title: 'Integrações via API', desc: 'Conecte com seu CRM e automações.' },
];

export default function PainelEmpresa() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { data: company, isLoading, isFetching, isError, error, refetch } = useMyCompany();
  const updateCompany = useUpdateMyCompany();

  const [title, setTitle] = useState('');
  const [segment, setSegment] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [googleReviewUrl, setGoogleReviewUrl] = useState('');
  const [description, setDescription] = useState('');

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (company) {
      setTitle(company.title ?? '');
      setSegment(company.segment ?? '');
      setPhone(company.whatsapp_number ?? '');
      setCity(company.city ?? '');
      setAddress(company.address ?? '');
      setWebsiteUrl(company.website_url ?? '');
      setInstagramUrl(getSocialMediaUrls(company.social_media).instagram || '');
      setGoogleReviewUrl(company.google_review_url ?? '');
      setDescription(company.description ?? '');
      setPreviewUrl(company.image_url ?? '');
    }
  }, [company]);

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
    if (!isLoading && !isError && !company) navigate('/cadastro', { replace: true });
  }, [isLoading, isError, company, navigate]);

  if (isError) {
    return (
      <div
        className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4 text-center"
        role="alert"
      >
        <p className="text-foreground">Não foi possível carregar o acesso da empresa.</p>
        <p className="text-sm text-muted-foreground">
          {error instanceof Error ? error.message : 'Tente novamente em instantes.'}
        </p>
        <Button onClick={() => void refetch()} disabled={isFetching}>
          {isFetching ? 'Tentando novamente...' : 'Tentar novamente'}
        </Button>
      </div>
    );
  }

  if (isLoading || !company) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const isDemo = company.plan_type === 'demo';
  const isPremium = ['premium', 'pro', 'enterprise'].includes(company.plan_type);
  const isPendingReview = company.review_status === 'pending';
  const isRejected = company.review_status === 'rejected';
  const upgradeUrl = getUpgradeUrl(company.title);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedPhone = normalizeBrazilianWhatsApp(phone);
    if (!normalizedPhone) {
      toast.error(WHATSAPP_INVALID_MESSAGE);
      return;
    }

    setIsUploading(true);
    try {
      let image_url = company?.image_url || '';

      if (imageFile) {
        if (!user) throw new Error('Sessão encerrada. Entre novamente para enviar a imagem.');
        image_url = await uploadCompanyImage(imageFile, user.id);
      } else if (!previewUrl) {
        image_url = ''; // if user removed it
      }

      await updateCompany.mutateAsync({
        title: title.trim(),
        segment: segment.trim(),
        whatsapp_number: normalizedPhone,
        city: city.trim(),
        address: address.trim(),
        website_url: websiteUrl.trim(),
        google_review_url: googleReviewUrl.trim(),
        description: description.trim(),
        image_url,
        social_media: (() => {
          const socialMedia = getSocialMediaUrls(company.social_media);
          if (instagramUrl.trim()) socialMedia.instagram = instagramUrl.trim();
          else delete socialMedia.instagram;
          return socialMedia;
        })(),
      });
    } catch (err) {
      toast.error('Erro ao salvar as alterações.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Painel da empresa | NoxaMag</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Faixa de upgrade */}
      <div className="bg-primary/10 border-b border-primary/30">
        <div className="container mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            {isDemo
              ? 'Você está na Versão Demo — recursos avançados bloqueados.'
              : 'Plano completo ativo. Obrigado!'}
          </p>
          {isDemo && (
            <Button asChild size="sm" className="gap-2">
              <a href={upgradeUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                Fazer upgrade / Falar com consultor
              </a>
            </Button>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-3xl space-y-8">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/')} className="text-muted-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Início
          </Button>
          <Button
            variant="ghost"
            className="text-muted-foreground"
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </Button>
        </div>

        {isPendingReview && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-100">
            <strong>Empresa em análise.</strong> Sua empresa será revisada em até 24 horas. Caso não
            atenda aos pré-requisitos, enviaremos um e-mail com o motivo e as orientações para
            corrigir.
          </div>
        )}

        {isRejected && company.rejection_reason && (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-900 dark:text-red-100">
            <strong>Cadastro não aprovado.</strong> {company.rejection_reason}
          </div>
        )}

        <header className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-3xl font-bold text-foreground">{company.title}</h1>
            {isDemo ? (
              <Badge className="bg-amber-500/20 text-amber-500 border border-amber-500/40">
                Versão Demo
              </Badge>
            ) : (
              <Badge className="gap-1">
                <Crown className="h-3 w-3" /> {company.plan_type}
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-sm">
            {user?.email}
            {!isPendingReview && !isRejected && (
              <>
                {' · '}
                <Link
                  to={generateCompanyUrl(company.slug)}
                  className="text-primary hover:underline"
                >
                  ver perfil público
                </Link>
              </>
            )}
          </p>
        </header>

        <SubscriptionCard planType={company.plan_type} />

        {isPremium && <CompanyMonthlyReport companyId={company.id} companyName={company.title} />}

        {/* Dados básicos */}
        <section className="rounded-2xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Dados básicos</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Nome da empresa</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="segment">Segmento</Label>
                <Input id="segment" value={segment} onChange={(e) => setSegment(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Cidade</Label>
                <CityAutocomplete
                  id="city"
                  value={city}
                  onChange={setCity}
                  placeholder="Ex: Campo Mourão"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone / WhatsApp</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="websiteUrl">Site / Link</Label>
                <Input
                  id="websiteUrl"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://www.suaempresa.com.br"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Endereço</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Rua das Flores, 123 - Centro"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="instagramUrl">Instagram</Label>
                <Input
                  id="instagramUrl"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="https://instagram.com/suaempresa"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="googleReviewUrl">Google Reviews</Label>
                <Input
                  id="googleReviewUrl"
                  value={googleReviewUrl}
                  onChange={(e) => setGoogleReviewUrl(e.target.value)}
                  placeholder="https://maps.google.com/?q=sua+empresa"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Fale um pouco sobre a sua empresa..."
                className="resize-none"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Logo da Empresa</Label>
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
                    disabled={updateCompany.isPending || isUploading}
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Recomendado: 400x400px. JPG, PNG ou WEBP.
                  </p>
                </div>
              </div>
            </div>

            <Button type="submit" disabled={updateCompany.isPending || isUploading}>
              {updateCompany.isPending || isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar alterações'
              )}
            </Button>
          </form>
        </section>

        <CompanyProfileCustomizer
          company={company}
          userId={user?.id}
          isSaving={updateCompany.isPending}
          onSave={(customization) => updateCompany.mutate(customization)}
        />

        {isPremium && (
          <CompanyGalleryManager
            companyId={company.id}
            galleryItems={normalizeCompanyGalleryItems(company.gallery_items)}
          />
        )}

        {isPremium && (
          <PremiumCompanyEditor
            company={company}
            isSaving={updateCompany.isPending}
            onSave={(updates) => updateCompany.mutateAsync(updates).then(() => undefined)}
          />
        )}

        <CompanyFaqManager companyId={company.id} />

        {isPremium && user && <CompanyProductsManager companyId={company.id} ownerId={user.id} />}

        {/* Recursos bloqueados */}
        {isDemo && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Recursos avançados</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {LOCKED_FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="relative rounded-2xl border border-border p-5 opacity-70"
                >
                  <div className="flex items-start gap-3">
                    <feature.icon className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-medium text-foreground flex items-center gap-2">
                        {feature.title}
                        <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                      </p>
                      <p className="text-sm text-muted-foreground">{feature.desc}</p>
                      <span className="inline-block text-[11px] font-semibold text-amber-500">
                        Disponível nos planos Pro/Enterprise
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center space-y-3">
              <h3 className="text-lg font-semibold text-foreground">
                Quer liberar tudo para sua empresa?
              </h3>
              <p className="text-sm text-muted-foreground">
                Assine com Pix ou cartão e o plano completo libera automaticamente após a
                confirmação do pagamento.
              </p>
              <div className="mx-auto max-w-sm">
                <SubscribeButtons />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
