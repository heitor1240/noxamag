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
import { Pencil, Trash2, Plus, Loader2, GripVertical, Search } from 'lucide-react';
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

interface SortableRowProps {
  company: Company;
  onEdit: (company: Company) => void;
  onDelete: (company: Company) => void;
  onToggleActive: (company: Company) => void;
  isTogglingActive: boolean;
}

function SortableRow({
  company,
  onEdit,
  onDelete,
  onToggleActive,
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
        <div className="flex items-center gap-2">
          {company.title}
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
        <div className="flex justify-end gap-2">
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
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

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
                      onDelete={handleDeleteClick}
                      onToggleActive={handleToggleActive}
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
