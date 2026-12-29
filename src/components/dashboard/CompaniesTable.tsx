import { useState, useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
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
import {
  Pencil,
  Trash2,
  Plus,
  Loader2,
  GripVertical,
  Search,
  Star,
  Crown,
  Mail,
} from 'lucide-react';
import {
  Company,
  CompanyInsert,
  useCompanies,
  useCreateCompany,
  useUpdateCompany,
  useDeleteCompany,
  useReorderCompanies,
  useToggleCompanyActive,
} from '@/hooks/useCompanies';
import { CompanyForm } from './CompanyForm';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ProfileQualityBadge } from './ProfileQualityBadge';
import { sendCompanyReviewEmail } from '@/lib/companyReviewEmails';
import { CompanyAccessDialog } from './CompanyAccessDialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SortableRowProps {
  company: Company;
  onEdit: (company: Company) => void;
  onManageAccess: (company: Company) => void;
  onDelete: (company: Company) => void;
  onToggleActive: (company: Company) => void;
  onPromoteToPremium: (company: Company) => Promise<void> | void;
  onRemovePremium: (company: Company) => Promise<void> | void;
  onManualPayment: (company: Company) => void;
  isTogglingActive: boolean;
}

function SortableRow({
  company,
  onEdit,
  onManageAccess,
  onDelete,
  onToggleActive,
  onPromoteToPremium,
  onRemovePremium,
  onManualPayment,
  isTogglingActive,
}: SortableRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: company.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      className={`${isDragging ? 'bg-muted' : ''} ${!company.is_active ? 'opacity-60' : ''}`}
    >
      <TableCell>
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
      </TableCell>
      <TableCell>
        <img
          src={company.image_url}
          alt={company.title}
          className="w-12 h-12 object-cover rounded-lg"
        />
      </TableCell>
      <TableCell className="font-medium">
        <div className="flex items-center gap-2 flex-wrap">
          {company.title}
          {company.plan_type === 'demo' ? (
            <Badge className="bg-amber-500/15 text-amber-600 border-amber-500/30 text-xs">
              Demo
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-xs">
              Premium
            </Badge>
          )}
          {!company.is_active && (
            <Badge variant="secondary" className="text-xs">
              Suspenso
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell>{company.city}</TableCell>
      <TableCell>{company.segment}</TableCell>
      <TableCell>
        <ProfileQualityBadge company={company} />
      </TableCell>
      <TableCell>
        <Switch
          checked={company.is_active}
          onCheckedChange={() => onToggleActive(company)}
          disabled={isTogglingActive}
        />
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2 flex-wrap">
          {company.plan_type === 'demo' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPromoteToPremium(company)}
            >
              Tornar Premium
            </Button>
          )}
          {company.plan_type !== 'demo' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRemovePremium(company)}
            >
              Remover Premium
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => onManualPayment(company)}>
            Registrar pagamento manual
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onManageAccess(company)}
            aria-label={`Gerenciar acesso de ${company.title}`}
            title="Acesso do cliente"
          >
            <Mail className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onEdit(company)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(company)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

export function CompaniesTable() {
  const { data: companies, isLoading } = useCompanies(true); // Include inactive companies in dashboard
  const createCompany = useCreateCompany();
  const updateCompany = useUpdateCompany();
  const deleteCompany = useDeleteCompany();
  const reorderCompanies = useReorderCompanies();
  const toggleActive = useToggleCompanyActive();

  const [formOpen, setFormOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [companyForAccess, setCompanyForAccess] = useState<Company | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [companyForManualPayment, setCompanyForManualPayment] = useState<Company | null>(null);
  const [registeringManualPayment, setRegisteringManualPayment] = useState(false);

  const demoCompanies = useMemo(
    () => companies?.filter((company) => company.plan_type === 'demo' && company.review_status !== 'rejected') ?? [],
    [companies],
  );

  const pendingCompanies = useMemo(
    () => companies?.filter((company) => company.review_status === 'pending') ?? [],
    [companies],
  );

  const averageDemoRating =
    demoCompanies.length > 0
      ? demoCompanies.reduce((sum, company) => sum + Number(company.rating || 0), 0) /
        demoCompanies.length
      : 0;

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Filter companies based on search query
  const filteredCompanies = useMemo(() => {
    if (!companies) return [];
    if (!searchQuery.trim()) return companies;

    const query = searchQuery.toLowerCase();
    return companies.filter(
      (company) =>
        company.title.toLowerCase().includes(query) ||
        company.city.toLowerCase().includes(query) ||
        company.segment.toLowerCase().includes(query),
    );
  }, [companies, searchQuery]);

  const handleCreate = () => {
    setEditingCompany(null);
    setFormOpen(true);
  };

  const handleEdit = (company: Company) => {
    setEditingCompany(company);
    setFormOpen(true);
  };

  const handleDeleteClick = (company: Company) => {
    setCompanyToDelete(company);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (companyToDelete) {
      await deleteCompany.mutateAsync(companyToDelete.id);
      setDeleteDialogOpen(false);
      setCompanyToDelete(null);
    }
  };

  const handleFormSubmit = async (data: CompanyInsert) => {
    if (editingCompany) {
      await updateCompany.mutateAsync({ id: editingCompany.id, ...data });
    } else {
      await createCompany.mutateAsync(data);
    }
  };

  const handleToggleActive = async (company: Company) => {
    await toggleActive.mutateAsync({ id: company.id, is_active: !company.is_active });
  };

  const handleApproveCompany = async (company: Company) => {
    await updateCompany.mutateAsync({
      id: company.id,
      plan_type: 'demo',
      review_status: 'approved',
      rejection_reason: null,
      is_active: true,
    });

    const emailAddress = company.contact_email || userEmailFromCompany(company);
    if (emailAddress) {
      await sendCompanyReviewEmail({
        companyName: company.title,
        contactEmail: emailAddress,
        type: 'approved',
      }).catch(() => undefined);
    }
  };

  const handlePromoteToPremium = async (company: Company) => {
    await updateCompany.mutateAsync({
      id: company.id,
      plan_type: 'premium',
      review_status: 'approved',
      is_active: true,
      subtitle: company.subtitle || `${company.segment} — perfil premium`,
    });

    const emailAddress = company.contact_email || userEmailFromCompany(company);
    if (emailAddress) {
      await sendCompanyReviewEmail({
        companyName: company.title,
        contactEmail: emailAddress,
        type: 'approved',
      }).catch(() => undefined);
    }
  };

  const handleRemovePremium = async (company: Company) => {
    await updateCompany.mutateAsync({
      id: company.id,
      plan_type: 'demo',
      review_status: 'approved',
      is_active: true,
      subtitle: `${company.segment} — perfil em versão Demo`,
    });
  };

  const handleManualPaymentConfirm = async () => {
    if (!companyForManualPayment) return;
    setRegisteringManualPayment(true);
    try {
      const { data } = await supabase.auth.getSession();
      const response = await fetch('/api/billing/manual', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${data.session?.access_token ?? ''}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ companyId: companyForManualPayment.id }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };
      if (!response.ok) throw new Error(result.error || 'Não foi possível registrar.');
      toast.success(result.message || 'Pagamento manual registrado.');
      setCompanyForManualPayment(null);
      window.location.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Não foi possível registrar.');
    } finally {
      setRegisteringManualPayment(false);
    }
  };

  const handleRejectCompany = async (company: Company) => {
    const reason = window.prompt(
      'Descreva o motivo da rejeição para o usuário:',
      'Não atendemos aos pré-requisitos exigidos para aprovação.',
    );

    if (reason === null) return;

    const finalReason = reason.trim() || 'Não atendemos aos pré-requisitos exigidos para aprovação.';

    await updateCompany.mutateAsync({
      id: company.id,
      review_status: 'rejected',
      rejection_reason: finalReason,
      is_active: false,
    });

    const emailAddress = company.contact_email || userEmailFromCompany(company);
    if (emailAddress) {
      await sendCompanyReviewEmail({
        companyName: company.title,
        contactEmail: emailAddress,
        type: 'rejected',
        reason: finalReason,
      }).catch(() => undefined);
    }
  };

  const userEmailFromCompany = (company: Company) => {
    if (company.contact_email) return company.contact_email;
    return '';
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id && companies) {
      const oldIndex = companies.findIndex((c) => c.id === active.id);
      const newIndex = companies.findIndex((c) => c.id === over.id);

      const reorderedCompanies = arrayMove(companies, oldIndex, newIndex);

      const updates = reorderedCompanies.map((company, index) => ({
        id: company.id,
        display_order: index + 1,
      }));

      reorderCompanies.mutate(updates);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-36" />
        </div>
        <div className="border rounded-lg">
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Empresas em demo</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge className="bg-amber-500/15 text-amber-600 border-amber-500/30">{demoCompanies.length}</Badge>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Em análise</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge className="bg-blue-500/15 text-blue-600 border-blue-500/30">{pendingCompanies.length}</Badge>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Média de avaliação</p>
          <div className="mt-2 flex items-center gap-2 font-semibold text-foreground">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            {demoCompanies.length > 0 ? `${averageDemoRating.toFixed(1)}/5` : '0.0/5'}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Controle premium</p>
          <div className="mt-2 flex items-center gap-2 text-foreground font-medium">
            <Crown className="h-4 w-4 text-primary" />
            {companies?.filter((company) => company.plan_type !== 'demo').length ?? 0}
          </div>
        </div>
      </div>

      {pendingCompanies.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold">Empresas em análise</h3>
            <Badge variant="outline" className="text-xs">
              {pendingCompanies.length} pendentes
            </Badge>
          </div>

          <div className="space-y-3">
            {pendingCompanies.map((company) => (
              <div
                key={company.id}
                className="flex flex-col gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-foreground">{company.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {company.city || 'Cidade não informada'} • {company.segment}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs rounded-full bg-blue-500/10 px-2 py-1 text-blue-700 dark:text-blue-300">
                    Aguardando revisão
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleApproveCompany(company)}
                      disabled={updateCompany.isPending}
                    >
                      Aprovar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRejectCompany(company)}
                      disabled={updateCompany.isPending}
                    >
                      Rejeitar
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {demoCompanies.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold">Avaliação de empresas demo</h3>
            <Badge variant="outline" className="text-xs">
              {demoCompanies.length} em revisão
            </Badge>
          </div>

          <div className="space-y-3">
            {demoCompanies.map((company) => (
              <div
                key={company.id}
                className="flex flex-col gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-foreground">{company.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {company.city} • {company.segment}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 rounded-full bg-yellow-500/10 px-2 py-1 text-sm font-medium text-yellow-600">
                    <Star className="h-3.5 w-3.5 fill-yellow-500" />
                    {Number(company.rating || 0).toFixed(1)}/5
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handlePromoteToPremium(company)}
                    disabled={updateCompany.isPending}
                  >
                    Tornar Premium
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold">Empresas Cadastradas</h2>
          <p className="text-sm text-muted-foreground">Arraste para reordenar</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar empresa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={handleCreate} className="gap-2 whitespace-nowrap">
            <Plus className="h-4 w-4" />
            Nova Empresa
          </Button>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead className="w-[80px]">Imagem</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Cidade</TableHead>
                <TableHead>Segmento</TableHead>
                <TableHead>Qualidade</TableHead>
                <TableHead className="w-[80px]">Ativo</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCompanies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {searchQuery ? 'Nenhuma empresa encontrada' : 'Nenhuma empresa cadastrada'}
                  </TableCell>
                </TableRow>
              ) : (
                <SortableContext
                  items={filteredCompanies.map((c) => c.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {filteredCompanies.map((company) => (
                    <SortableRow
                      key={company.id}
                      company={company}
                      onEdit={handleEdit}
                      onManageAccess={setCompanyForAccess}
                      onDelete={handleDeleteClick}
                      onToggleActive={handleToggleActive}
                      onPromoteToPremium={handlePromoteToPremium}
                      onRemovePremium={handleRemovePremium}
                      onManualPayment={setCompanyForManualPayment}
                      isTogglingActive={toggleActive.isPending}
                    />
                  ))}
                </SortableContext>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>

      {/* Form Dialog */}
      <CompanyForm
        open={formOpen}
        onOpenChange={setFormOpen}
        company={editingCompany}
        onSubmit={handleFormSubmit}
        isLoading={createCompany.isPending || updateCompany.isPending}
      />

      <CompanyAccessDialog
        company={companyForAccess}
        open={companyForAccess !== null}
        onOpenChange={(open) => {
          if (!open) setCompanyForAccess(null);
        }}
      />

      {/* Pagamento manual (dinheiro na hora) */}
      <AlertDialog
        open={companyForManualPayment !== null}
        onOpenChange={(open) => {
          if (!open) setCompanyForManualPayment(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Registrar pagamento manual?</AlertDialogTitle>
            <AlertDialogDescription>
              Confirmar que {companyForManualPayment?.title} pagou R$ 100 em dinheiro.
              O plano completo fica ativo por 1 mês a partir de hoje (ou estende 1 mês
              se já estiver vigente) e o registro fica no histórico.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleManualPaymentConfirm}
              disabled={registeringManualPayment}
            >
              {registeringManualPayment && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Registrar R$ 100
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Empresa</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir "{companyToDelete?.title}"? Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteCompany.isPending}
            >
              {deleteCompany.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
