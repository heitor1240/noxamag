/**
 * Normalização e validação de WhatsApp brasileiro.
 *
 * Formato canônico salvo/exibido: somente dígitos com DDI 55 + DDD +
 * número (12 dígitos para fixo de 8, 13 para celular de 9). Números
 * digitados sem DDI (10 ou 11 dígitos) ganham o 55. Qualquer outra
 * forma é inválida e NÃO deve gerar link wa.me — link quebrado em
 * perfil público custa contato do cliente pagante (auditoria 28/12/2026:
 * Campo Toldos com 12 dígitos faltando um, João Maia sem DDI).
 */
export function normalizeBrazilianWhatsApp(input: string | null | undefined): string | null {
  if (!input) return null;
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
  if (digits.length !== 12 && digits.length !== 13) return null;
  if (!digits.startsWith('55')) return null;

  const ddd = digits.slice(2, 4);
  if (!/^[1-9]\d$/.test(ddd)) return null;

  const subscriber = digits.slice(4);
  if (subscriber.length === 9) {
    // Celular: 9 dígitos começando com 9.
    if (!subscriber.startsWith('9')) return null;
  } else {
    // Fixo (WhatsApp Business): 8 dígitos começando de 2 a 5.
    if (!/^[2-5]/.test(subscriber)) return null;
  }
  return digits;
}

export function isValidBrazilianWhatsApp(input: string | null | undefined): boolean {
  return normalizeBrazilianWhatsApp(input) !== null;
}

/** URL wa.me somente para número válido; null caso contrário. */
export function whatsappUrl(
  input: string | null | undefined,
  text?: string,
): string | null {
  const normalized = normalizeBrazilianWhatsApp(input);
  if (!normalized) return null;
  return text
    ? `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${normalized}`;
}

/** Exibição amigável: +55 (44) 99999-9999 / +55 (44) 3333-3333. */
export function formatBrazilianWhatsApp(input: string | null | undefined): string | null {
  const normalized = normalizeBrazilianWhatsApp(input);
  if (!normalized) return null;
  const ddd = normalized.slice(2, 4);
  const subscriber = normalized.slice(4);
  const splitAt = subscriber.length - 4;
  return `+55 (${ddd}) ${subscriber.slice(0, splitAt)}-${subscriber.slice(splitAt)}`;
}

export const WHATSAPP_INVALID_MESSAGE =
  'WhatsApp inválido: informe DDD + número (celular com 9 dígitos), com ou sem o 55 na frente.';
