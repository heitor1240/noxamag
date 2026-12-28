/**
 * Perguntas frequentes da empresa.
 *
 * A fonte da verdade é a tabela `company_faqs` no Supabase: o cliente
 * cadastra, edita e ordena as perguntas no painel da empresa, e tanto a
 * página pública (React) quanto o HTML entregue pelo servidor apenas leem
 * e exibem esse conteúdo. Nada de FAQ fixo no código.
 */

export interface CompanyFaq {
  id: string;
  company_id: string;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CompanyFaqInput {
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
}

export const MAX_COMPANY_FAQS = 20;
export const MAX_FAQ_QUESTION_LENGTH = 200;
export const MAX_FAQ_ANSWER_LENGTH = 2000;

/** Limpa espaços e descarta perguntas/respostas vazias ou duplicadas. */
export function normalizeCompanyFaqs(
  faqs: Array<Partial<CompanyFaq>> | null | undefined,
): CompanyFaq[] {
  if (!Array.isArray(faqs)) return [];

  const seenQuestions = new Set<string>();
  const normalized: CompanyFaq[] = [];

  for (const faq of faqs) {
    const question = typeof faq?.question === 'string' ? faq.question.trim() : '';
    const answer = typeof faq?.answer === 'string' ? faq.answer.trim() : '';
    if (!question || !answer) continue;

    const dedupeKey = question.toLowerCase();
    if (seenQuestions.has(dedupeKey)) continue;
    seenQuestions.add(dedupeKey);

    normalized.push({
      id: typeof faq.id === 'string' ? faq.id : '',
      company_id: typeof faq.company_id === 'string' ? faq.company_id : '',
      question: question.slice(0, MAX_FAQ_QUESTION_LENGTH),
      answer: answer.slice(0, MAX_FAQ_ANSWER_LENGTH),
      display_order:
        typeof faq.display_order === 'number' && Number.isFinite(faq.display_order)
          ? faq.display_order
          : normalized.length,
      is_active: faq.is_active !== false,
      created_at: typeof faq.created_at === 'string' ? faq.created_at : '',
      updated_at: typeof faq.updated_at === 'string' ? faq.updated_at : '',
    });

    if (normalized.length >= MAX_COMPANY_FAQS) break;
  }

  return normalized.sort(
    (a, b) =>
      a.display_order - b.display_order || a.created_at.localeCompare(b.created_at),
  );
}

/** Somente FAQs ativas aparecem no perfil público e nos dados estruturados. */
export function publicCompanyFaqs(
  faqs: Array<Partial<CompanyFaq>> | null | undefined,
): CompanyFaq[] {
  return normalizeCompanyFaqs(faqs).filter((faq) => faq.is_active);
}
