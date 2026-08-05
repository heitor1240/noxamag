// Configurações da versão Demo (auto-cadastro de empresas)

export const UPGRADE_WHATSAPP = '5547992094044';

export const UPGRADE_MESSAGE =
  'Olá! Estou usando a versão Demo do NoxaMag e gostaria de falar sobre o plano completo.';

export function getUpgradeUrl(companyName?: string) {
  const text = companyName
    ? `${UPGRADE_MESSAGE} Minha empresa: ${companyName}.`
    : UPGRADE_MESSAGE;
  return `https://wa.me/${UPGRADE_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export const DEMO_PLAN = 'demo';
