import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  useCreateCompanyFaq,
  useDeleteCompanyFaq,
  useMyCompanyFaqs,
  useUpdateCompanyFaq,
  type CompanyFaq,
} from '@/hooks/useCompanyFaqs';
import {
  MAX_COMPANY_FAQS,
  MAX_FAQ_ANSWER_LENGTH,
  MAX_FAQ_QUESTION_LENGTH,
} from '@/lib/companyFaq';

interface CompanyFaqManagerProps {
  companyId: string;
}

const EMPTY_FORM = {
  question: '',
  answer: '',
  isActive: true,
};

/**
 * Perguntas frequentes editáveis pelo cliente no painel da empresa.
 *
 * É aqui que o conteúdo nasce: o cliente cadastra as perguntas que os
 * clientes dele realmente fazem e responde com as próprias palavras.
 * Depois de salvo no banco, o perfil público e o HTML entregue pelo
 * servidor exibem exatamente esse texto, inclusive para buscadores e
 * assistentes de IA.
 */
export function CompanyFaqManager({ companyId }: CompanyFaqManagerProps) {
  const { data: faqs = [], isLoading, isError } = useMyCompanyFaqs(companyId);
  const createFaq = useCreateCompanyFaq(companyId);
  const updateFaq = useUpdateCompanyFaq(companyId);
  const deleteFaq = useDeleteCompanyFaq(companyId);
  const [formOpen, setFormOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<CompanyFaq | null>(null);
  const [faqToDelete, setFaqToDelete] = useState<CompanyFaq | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const isSaving = createFaq.isPending || updateFaq.isPending;
  const reachedLimit = faqs.length >= MAX_COMPANY_FAQS;

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingFaq(null);
    setFormOpen(false);
  };

  const startEditing = (faq: CompanyFaq) => {
    setEditingFaq(faq);
    setForm({
      question: faq.question,
      answer: faq.answer,
      isActive: faq.is_active,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const question = form.question.trim();
    const answer = form.answer.trim();
    if (!question || !answer) {
      toast.error('Preencha a pergunta e a resposta.');
      return;
    }

    try {
      if (editingFaq) {
        await updateFaq.mutateAsync({
          id: editingFaq.id,
          question,
          answer,
          is_active: form.isActive,
        });
      } else {
        await createFaq.mutateAsync({
          question,
          answer,
          display_order: faqs.length,
          is_active: form.isActive,
        });
      }
      resetForm();
    } catch {
      // O hook já exibe a mensagem de erro.
    }
  };

  const moveFaq = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= faqs.length) return;

    const current = faqs[index];
    const target = faqs[targetIndex];
    try {
      await updateFaq.mutateAsync({ id: current.id, display_order: targetIndex });
      await updateFaq.mutateAsync({ id: target.id, display_order: index });
    } catch {
      // O hook já exibe a mensagem de erro.
    }
  };

  const toggleActive = async (faq: CompanyFaq) => {
    try {
      await updateFaq.mutateAsync({ id: faq.id, is_active: !faq.is_active });
    } catch {
      // O hook já exibe a mensagem de erro.
    }
  };

  const handleDelete = () => {
    if (!faqToDelete) return;
    deleteFaq.mutate(faqToDelete.id, {
      onSuccess: () => setFaqToDelete(null),
    });
  };

  return (
    <section className="space-y-5 rounded-2xl border border-border p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Perguntas frequentes</h2>
          <p className="text-sm text-muted-foreground">
            Cadastre as perguntas que seus clientes mais fazem e responda com as suas palavras.
            Elas aparecem no perfil público e ajudam buscadores e assistentes de IA a indicar a
            sua empresa. Até {MAX_COMPANY_FAQS} perguntas.
          </p>
        </div>
        {!formOpen && (
          <Button
            type="button"
            onClick={() => setFormOpen(true)}
            disabled={reachedLimit}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Adicionar pergunta
          </Button>
        )}
      </div>

      {isError && (
        <Alert variant="destructive">
          <AlertDescription>
            Não foi possível carregar as perguntas frequentes. Tente novamente em instantes.
          </AlertDescription>
        </Alert>
      )}

      {formOpen && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-medium">{editingFaq ? 'Editar pergunta' : 'Nova pergunta'}</h3>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={resetForm}
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="faq-question">Pergunta</Label>
            <Input
              id="faq-question"
              value={form.question}
              onChange={(event) =>
                setForm((current) => ({ ...current, question: event.target.value }))
              }
              maxLength={MAX_FAQ_QUESTION_LENGTH}
              placeholder="Ex.: Vocês atendem quais cidades?"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="faq-answer">Resposta</Label>
            <Textarea
              id="faq-answer"
              value={form.answer}
              onChange={(event) =>
                setForm((current) => ({ ...current, answer: event.target.value }))
              }
              maxLength={MAX_FAQ_ANSWER_LENGTH}
              placeholder="Responda em uma ou duas frases, com informação direta."
              rows={3}
              required
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) =>
                setForm((current) => ({ ...current, isActive: event.target.checked }))
              }
              className="h-4 w-4"
            />
            Exibir no perfil público
          </label>

          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Salvando...' : editingFaq ? 'Salvar pergunta' : 'Adicionar pergunta'}
          </Button>
        </form>
      )}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Carregando perguntas...</p>
      ) : faqs.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhuma pergunta cadastrada ainda. Comece pelas dúvidas que você mais recebe no
          WhatsApp.
        </p>
      ) : (
        <ul className="space-y-3">
          {faqs.map((faq, index) => (
            <li
              key={faq.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border p-4"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-medium text-foreground">{faq.question}</p>
                <p className="text-sm text-muted-foreground">{faq.answer}</p>
                {!faq.is_active && (
                  <p className="text-xs font-medium text-amber-500">
                    Oculta do perfil público
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => void moveFaq(index, -1)}
                  disabled={index === 0 || isSaving}
                  aria-label="Mover pergunta para cima"
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => void moveFaq(index, 1)}
                  disabled={index === faqs.length - 1 || isSaving}
                  aria-label="Mover pergunta para baixo"
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => void toggleActive(faq)}
                  disabled={isSaving}
                  aria-label={faq.is_active ? 'Ocultar pergunta' : 'Exibir pergunta'}
                >
                  {faq.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => startEditing(faq)}
                  aria-label="Editar pergunta"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setFaqToDelete(faq)}
                  aria-label="Remover pergunta"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog
        open={Boolean(faqToDelete)}
        onOpenChange={(open) => {
          if (!open) setFaqToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover pergunta?</AlertDialogTitle>
            <AlertDialogDescription>
              A pergunta sai do perfil público imediatamente. Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Remover</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
