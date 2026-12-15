import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Company } from '@/hooks/useCompanies';
import {
  useCompanyClientAccess,
  useUpdateCompanyClientAccess,
} from '@/hooks/useCompanyClientAccess';

interface CompanyAccessDialogProps {
  company: Company | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CompanyAccessDialog({ company, open, onOpenChange }: CompanyAccessDialogProps) {
  const {
    data: assignedEmail,
    isLoading,
    isError,
    refetch,
  } = useCompanyClientAccess(open ? company?.id : undefined);
  const updateAccess = useUpdateCompanyClientAccess();
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (assignedEmail !== undefined) setEmail(assignedEmail);
  }, [assignedEmail]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!company) return;

    updateAccess.mutate(
      { companyId: company.id, email: email.trim().toLowerCase() },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  const handleRemove = async () => {
    if (!company) return;

    updateAccess.mutate(
      { companyId: company.id, email: '' },
      {
        onSuccess: () => {
          setEmail('');
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Acesso do cliente</DialogTitle>
          <DialogDescription>
            Informe o email que poderá acessar e gerenciar <strong>{company?.title}</strong> no
            painel da empresa. O cliente precisa entrar ou criar uma conta usando esse email.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client-access-email">Email do cliente</Label>
            <Input
              id="client-access-email"
              type="email"
              autoComplete="email"
              placeholder="cliente@empresa.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={isLoading || updateAccess.isPending}
            />
          </div>
          {isError && (
            <div className="text-sm text-destructive" role="alert">
              Não foi possível carregar o email atual.{' '}
              <button type="button" className="underline" onClick={() => refetch()}>
                Tentar novamente
              </button>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            {assignedEmail && (
              <Button
                type="button"
                variant="outline"
                onClick={handleRemove}
                disabled={isLoading || isError || updateAccess.isPending}
              >
                Remover acesso
              </Button>
            )}
            <Button type="submit" disabled={isLoading || isError || updateAccess.isPending}>
              {updateAccess.isPending ? 'Salvando...' : 'Salvar email'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
