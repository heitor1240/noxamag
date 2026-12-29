import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Crown, Loader2, QrCode, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/contexts/AuthContext';
import {
  useCancelSubscription,
  useStartCheckout,
  useSubscriptionStatus,
} from '@/hooks/useSubscription';
import { getUpgradeUrl } from '@/config/demo';

/**
 * Assinatura do NoxaMag (R$ 100/mês) via Asaas.
 * Pix ou cartão são informados na página hospedada do Asaas; o
 * premium libera sozinho quando o pagamento é confirmado.
 */

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('pt-BR');
}

export function SubscribeButtons({ className = '' }: { className?: string }) {
  const { user } = useAuth();
  const startCheckout = useStartCheckout();
  const [method, setMethod] = useState<'pix' | 'card' | null>(null);

  if (!user) {
    return (
      <div className={`flex flex-col gap-3 ${className}`}>
        <Button asChild size="lg" className="w-full">
          <Link to="/cadastro">Assinar por R$ 100/mês</Link>
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Crie a conta da empresa e pague com Pix ou cartão no painel.
        </p>
      </div>
    );
  }

  const start = (chosen: 'pix' | 'card') => {
    setMethod(chosen);
    startCheckout.mutate(chosen, { onSettled: () => setMethod(null) });
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <Button
        size="lg"
        className="w-full"
        disabled={startCheckout.isPending}
        onClick={() => start('pix')}
      >
        {method === 'pix' ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <QrCode className="mr-2 h-5 w-5" />
        )}
        Assinar por R$ 100/mês no Pix
      </Button>
      <Button
        size="lg"
        variant="outline"
        className="w-full"
        disabled={startCheckout.isPending}
        onClick={() => start('card')}
      >
        {method === 'card' ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <CreditCard className="mr-2 h-5 w-5" />
        )}
        Assinar por R$ 100/mês no cartão
      </Button>
      <p className="flex items-start justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Pagamento processado pelo Asaas em página segura. O plano completo libera
        automaticamente após a confirmação e você pode cancelar quando quiser.
      </p>
    </div>
  );
}

export function SubscriptionCard({ planType }: { planType: string }) {
  const { data, isLoading } = useSubscriptionStatus();
  const cancelSubscription = useCancelSubscription();
  const subscription = data?.subscription ?? null;
  const isPremium = ['premium', 'pro', 'enterprise'].includes(planType);

  const periodEnd = formatDate(subscription?.currentPeriodEnd ?? null);
  const nextDue = formatDate(subscription?.nextDueDate ?? null);
  const graceUntil = formatDate(subscription?.graceUntil ?? null);

  return (
    <section className="rounded-2xl border border-border p-6 space-y-4">
      <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
        <Crown className="h-5 w-5 text-primary" />
        Assinatura
      </h2>

      {isLoading ? (
        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Carregando assinatura...
        </p>
      ) : subscription?.status === 'active' ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Plano completo ativo por R$ 100/mês
            {subscription.billingType === 'PIX'
              ? ' no Pix'
              : subscription.billingType === 'CREDIT_CARD'
                ? ' no cartão de crédito'
                : ''}
            .{nextDue ? ` Próxima cobrança em ${nextDue}.` : ''}
          </p>
          <CancelButton
            pending={cancelSubscription.isPending}
            onConfirm={() => cancelSubscription.mutate()}
          />
        </div>
      ) : subscription?.status === 'past_due' ? (
        <div className="space-y-3">
          <p className="text-sm text-amber-700 dark:text-amber-300">
            A última cobrança venceu e ainda não foi paga.
            {graceUntil
              ? ` Regularize até ${graceUntil} para não voltar para a versão demo.`
              : ' Regularize para não voltar para a versão demo.'}{' '}
            O link de pagamento foi enviado pelo Asaas.
          </p>
          <CancelButton
            pending={cancelSubscription.isPending}
            onConfirm={() => cancelSubscription.mutate()}
          />
        </div>
      ) : subscription?.status === 'canceled' && subscription.cancelAtPeriodEnd ? (
        <p className="text-sm text-muted-foreground">
          Assinatura cancelada. O plano completo continua até{' '}
          {periodEnd ?? 'o fim do período já pago'} e depois volta para a versão demo,
          sem apagar seus dados.
        </p>
      ) : subscription?.status === 'pending' ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Falta concluir o pagamento para liberar o plano completo. Assim que o Asaas
            confirmar, a liberação é automática.
          </p>
          {subscription.checkoutUrl ? (
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild className="w-full sm:w-auto">
                <a href={subscription.checkoutUrl}>Continuar pagamento</a>
              </Button>
              <SwitchMethodButton billingType={subscription.billingType} />
            </div>
          ) : (
            <SubscribeButtons />
          )}
        </div>
      ) : isPremium ? (
        <p className="text-sm text-muted-foreground">
          Plano completo ativo. Para qualquer ajuste na assinatura, fale com a gente no{' '}
          <a
            href={getUpgradeUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            WhatsApp
          </a>
          .
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Você está na versão demo. Assine para publicar o perfil, liberar produtos,
            galeria e aparecer nas buscas e nas IAs.
          </p>
          <SubscribeButtons />
        </div>
      )}
    </section>
  );
}

/**
 * Troca a forma de pagamento de um checkout pendente (ex.: cartão ->
 * Pix). O servidor encerra o link antigo no Asaas e gera um novo na
 * forma escolhida, mantendo uma única assinatura viva por empresa.
 */
function SwitchMethodButton({ billingType }: { billingType: string }) {
  const startCheckout = useStartCheckout();
  const target = billingType === 'CREDIT_CARD' ? 'pix' : 'card';

  return (
    <Button
      variant="outline"
      className="w-full sm:w-auto"
      disabled={startCheckout.isPending}
      onClick={() => startCheckout.mutate(target)}
    >
      {startCheckout.isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : target === 'pix' ? (
        <QrCode className="mr-2 h-4 w-4" />
      ) : (
        <CreditCard className="mr-2 h-4 w-4" />
      )}
      {target === 'pix' ? 'Trocar para Pix' : 'Trocar para cartão'}
    </Button>
  );
}

function CancelButton({
  pending,
  onConfirm,
}: {
  pending: boolean;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" disabled={pending}>
          {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Cancelar assinatura
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancelar a assinatura?</AlertDialogTitle>
          <AlertDialogDescription>
            As próximas cobranças param e o plano completo continua até o fim do período
            já pago. Depois disso o perfil volta para a versão demo, sem apagar seus
            dados. Você pode assinar de novo quando quiser.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Manter assinatura</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Cancelar assinatura</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
