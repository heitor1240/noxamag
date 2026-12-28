import { describe, expect, it } from 'vitest';
import {
  formatBrazilianWhatsApp,
  isValidBrazilianWhatsApp,
  normalizeBrazilianWhatsApp,
  whatsappUrl,
} from './whatsapp';

describe('normalizeBrazilianWhatsApp', () => {
  it('aceita celular completo com DDI', () => {
    expect(normalizeBrazilianWhatsApp('5544997478142')).toBe('5544997478142');
  });

  it('adiciona DDI quando falta (caso João Maia)', () => {
    expect(normalizeBrazilianWhatsApp('44997436984')).toBe('5544997436984');
  });

  it('aceita máscara e prefixo internacional 00', () => {
    expect(normalizeBrazilianWhatsApp('+55 (44) 99974-7814')).toBe('5544999747814');
    expect(normalizeBrazilianWhatsApp('005544999747814')).toBe('5544999747814');
  });

  it('aceita fixo de 8 dígitos', () => {
    expect(normalizeBrazilianWhatsApp('4433334444')).toBe('554433334444');
  });

  it('rejeita número faltando dígito (caso Campo Toldos)', () => {
    expect(normalizeBrazilianWhatsApp('554499956130')).toBeNull();
  });

  it('rejeita celular sem o 9, DDD inválido e lixo', () => {
    expect(normalizeBrazilianWhatsApp('5544889747814')).toBeNull();
    expect(normalizeBrazilianWhatsApp('5504999747814')).toBeNull();
    expect(normalizeBrazilianWhatsApp('123')).toBeNull();
    expect(normalizeBrazilianWhatsApp('')).toBeNull();
    expect(normalizeBrazilianWhatsApp(null)).toBeNull();
    expect(normalizeBrazilianWhatsApp(undefined)).toBeNull();
  });
});

describe('whatsappUrl', () => {
  it('gera link com texto codificado', () => {
    expect(whatsappUrl('44997436984', 'Olá! Vim pelo NoxaMag.')).toBe(
      'https://wa.me/5544997436984?text=Ol%C3%A1!%20Vim%20pelo%20NoxaMag.',
    );
  });

  it('não gera link para número inválido', () => {
    expect(whatsappUrl('554499956130')).toBeNull();
    expect(isValidBrazilianWhatsApp('554499956130')).toBe(false);
  });
});

describe('formatBrazilianWhatsApp', () => {
  it('formata celular e fixo', () => {
    expect(formatBrazilianWhatsApp('5544997478142')).toBe('+55 (44) 99747-8142');
    expect(formatBrazilianWhatsApp('4433334444')).toBe('+55 (44) 3333-4444');
    expect(formatBrazilianWhatsApp('554499956130')).toBeNull();
  });
});
