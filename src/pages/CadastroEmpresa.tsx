import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ArrowLeft, Building2, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useMyCompany, useCreateDemoCompany } from '@/hooks/useMyCompany';

const schema = z.object({
  title: z.string().trim().min(2, 'Informe o nome da empresa').max(100),
  segment: z.string().trim().min(2, 'Informe o segmento').max(60),
  whatsapp_number: z
    .string()
    .trim()
    .regex(/^\d{10,13}$/, 'Informe o telefone com DDD (somente números)'),
});

export default function CadastroEmpresa() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: myCompany, isLoading } = useMyCompany();
  const createCompany = useCreateDemoCompany();

  const [title, setTitle] = useState('');
  const [segment, setSegment] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (myCompany) navigate('/painel', { replace: true });
  }, [myCompany, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = schema.safeParse({
      title,
      segment,
      whatsapp_number: phone.replace(/\D/g, ''),
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        fieldErrors[String(err.path[0])] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    await createCompany.mutateAsync({
      title: result.data.title!,
      segment: result.data.segment!,
      whatsapp_number: result.data.whatsapp_number!,
    });
    navigate('/painel', { replace: true });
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
                disabled={createCompany.isPending}
              />
              {errors.title && <p className="text-destructive text-sm">{errors.title}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="segment">Segmento</Label>
              <Input
                id="segment"
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                placeholder="Ex: Alimentação"
                disabled={createCompany.isPending}
              />
              {errors.segment && <p className="text-destructive text-sm">{errors.segment}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefone / WhatsApp</Label>
              <Input
                id="phone"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(47) 99999-0000"
                disabled={createCompany.isPending}
              />
              {errors.whatsapp_number && (
                <p className="text-destructive text-sm">{errors.whatsapp_number}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={createCompany.isPending}>
              {createCompany.isPending ? 'Criando...' : 'Criar empresa Demo'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
