import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { usePublicCompanyFaqs } from '@/hooks/useCompanyFaqs';

interface CompanyFaqSectionProps {
  companyId: string;
  companyName: string;
  enabled?: boolean;
}

/**
 * Perguntas frequentes no perfil público, lidas da tabela company_faqs
 * (conteúdo cadastrado pelo cliente no painel). O mesmo conteúdo é
 * entregue no HTML do servidor, então pessoa e robô leem o mesmo texto.
 */
export function CompanyFaqSection({ companyId, companyName, enabled = true }: CompanyFaqSectionProps) {
  const { data: faqs = [] } = usePublicCompanyFaqs(companyId, enabled);

  if (faqs.length === 0) return null;

  return (
    <section className="mb-8" aria-labelledby="company-faq-heading">
      <h2 id="company-faq-heading" className="mb-4 text-xl font-semibold text-foreground">
        Perguntas frequentes sobre {companyName}
      </h2>
      <Accordion type="single" collapsible className="rounded-xl border border-border px-4">
        {faqs.map((faq) => (
          <AccordionItem key={faq.id} value={faq.id}>
            <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
            <AccordionContent className="whitespace-pre-line text-muted-foreground">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
