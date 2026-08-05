import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Crown,
  Download,
  Images,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Plug,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useMyCompany, useUpdateMyCompany } from '@/hooks/useMyCompany';
import { getUpgradeUrl } from '@/config/demo';
import { generateCompanyUrl } from '@/lib/slugify';

const LOCKED_FEATURES = [
  { icon: BarChart3, title: 'Relatórios avançados', desc: 'Visitas, cliques e origem dos leads.' },
  { icon: Images, title: 'Galeria de fotos e vídeos', desc: 'Mostre seu espaço e seus produtos.' },
  { icon: Download, title: 'Exportação de dados', desc: 'Baixe seus contatos em CSV.' },
  { icon: Plug, title: 'Integrações via API', desc: 'Conecte com seu CRM e automações.' },
];

export default function PainelEmpresa() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { data: company, isLoading } = useMyCompany();
  const updateCompany = useUpdateMyCompany();

  const [title, setTitle] = useState('');
  const [segment, setSegment] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    if (company) {
      setTitle(company.title ?? '');
      setSegment(company.segment ?? '');
      setPhone(company.whatsapp_number ?? '');
      setCity(company.city ?? '');
    }
  }, [company]);

  useEffect(() => {
    if (!isLoading && !company) navigate('/cadastro', { replace: true });
  }, [isLoading, company, navigate]);

  if (isLoading || !company) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const isDemo = company.plan_type === 'demo';
  const upgradeUrl = getUpgradeUrl(company.title);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompany.mutate({
      id: company.id,
      title: title.trim(),
      segment: segment.trim(),
      whatsapp_number: phone.replace(/\D/g, ''),
      city: city.trim(),
    });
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
            {user?.email} ·{' '}
            <Link to={generateCompanyUrl(company.slug)} className="text-primary hover:underline">
              ver perfil público
            </Link>
          </p>
        </header>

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
                <Input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex: Balneário Camboriú"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone / WhatsApp</Label>
              <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <Button type="submit" disabled={updateCompany.isPending}>
              {updateCompany.isPending ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </form>
        </section>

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
                Fale com um consultor da GV360 e ative o plano completo.
              </p>
              <Button asChild className="gap-2">
                <a href={upgradeUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4" />
                  Falar no WhatsApp
                </a>
              </Button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
