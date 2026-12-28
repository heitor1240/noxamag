import { describe, expect, it } from 'vitest';
import { normalizeCompanyFaqs, publicCompanyFaqs } from './companyFaq';

describe('normalizeCompanyFaqs', () => {
  it('descarta vazios, duplicadas e ordena por display_order', () => {
    const faqs = normalizeCompanyFaqs([
      { question: 'Vocês atendem quais cidades?', answer: 'Campo Mourão e região.', display_order: 2 },
      { question: '  ', answer: 'sem pergunta', display_order: 0 },
      { question: 'Como peço orçamento?', answer: '  Pelo WhatsApp.  ', display_order: 1 },
      { question: 'como peço orçamento?', answer: 'duplicada', display_order: 3 },
      { question: 'Sem resposta', answer: '   ', display_order: 4 },
    ]);

    expect(faqs.map((faq) => faq.question)).toEqual([
      'Como peço orçamento?',
      'Vocês atendem quais cidades?',
    ]);
    expect(faqs[0].answer).toBe('Pelo WhatsApp.');
  });

  it('retorna lista vazia para entrada inválida', () => {
    expect(normalizeCompanyFaqs(null)).toEqual([]);
    expect(normalizeCompanyFaqs(undefined)).toEqual([]);
  });
});

describe('publicCompanyFaqs', () => {
  it('mantém apenas FAQs ativas', () => {
    const faqs = publicCompanyFaqs([
      { question: 'Ativa?', answer: 'Sim.', is_active: true },
      { question: 'Oculta?', answer: 'Não aparece.', is_active: false },
    ]);

    expect(faqs).toHaveLength(1);
    expect(faqs[0].question).toBe('Ativa?');
  });
});
