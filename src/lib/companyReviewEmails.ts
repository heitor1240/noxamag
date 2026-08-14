export type CompanyReviewEmailType = 'approved' | 'rejected';

interface CompanyReviewEmailPayload {
  companyName: string;
  contactEmail: string;
  type: CompanyReviewEmailType;
  reason?: string;
}

export async function sendCompanyReviewEmail({
  companyName,
  contactEmail,
  type,
  reason,
}: CompanyReviewEmailPayload) {
  const webhookUrl = import.meta.env.VITE_COMPANY_REVIEW_EMAIL_WEBHOOK;

  if (!webhookUrl) {
    console.info('[company-review-email] webhook not configured; skipping email send', {
      companyName,
      contactEmail,
      type,
      reason,
    });
    return { sent: false, skipped: true };
  }

  const message =
    type === 'approved'
      ? `Parabéns! Sua empresa ${companyName} foi aprovada e entrou com sucesso em nosso catálogo.`
      : `Sua empresa ${companyName} não foi aprovada no momento. Motivo: ${reason || 'não atendemos aos pré-requisitos.'}`;

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      to: contactEmail,
      subject:
        type === 'approved'
          ? 'Sua empresa entrou com sucesso no NoxaMag'
          : 'Atualização da análise da sua empresa',
      message,
      companyName,
      type,
      reason,
    }),
  });

  if (!response.ok) {
    throw new Error(`Falha ao enviar e-mail de revisão da empresa: ${response.status}`);
  }

  return { sent: true, skipped: false };
}
