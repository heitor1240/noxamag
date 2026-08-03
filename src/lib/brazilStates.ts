// Mapeamento de cidades brasileiras para UF (estado).
// Usado para o filtro de Estado no buscador.

export const BRAZIL_STATES: { uf: string; name: string }[] = [
  { uf: 'AC', name: 'Acre' },
  { uf: 'AL', name: 'Alagoas' },
  { uf: 'AP', name: 'Amapá' },
  { uf: 'AM', name: 'Amazonas' },
  { uf: 'BA', name: 'Bahia' },
  { uf: 'CE', name: 'Ceará' },
  { uf: 'DF', name: 'Distrito Federal' },
  { uf: 'ES', name: 'Espírito Santo' },
  { uf: 'GO', name: 'Goiás' },
  { uf: 'MA', name: 'Maranhão' },
  { uf: 'MT', name: 'Mato Grosso' },
  { uf: 'MS', name: 'Mato Grosso do Sul' },
  { uf: 'MG', name: 'Minas Gerais' },
  { uf: 'PA', name: 'Pará' },
  { uf: 'PB', name: 'Paraíba' },
  { uf: 'PR', name: 'Paraná' },
  { uf: 'PE', name: 'Pernambuco' },
  { uf: 'PI', name: 'Piauí' },
  { uf: 'RJ', name: 'Rio de Janeiro' },
  { uf: 'RN', name: 'Rio Grande do Norte' },
  { uf: 'RS', name: 'Rio Grande do Sul' },
  { uf: 'RO', name: 'Rondônia' },
  { uf: 'RR', name: 'Roraima' },
  { uf: 'SC', name: 'Santa Catarina' },
  { uf: 'SP', name: 'São Paulo' },
  { uf: 'SE', name: 'Sergipe' },
  { uf: 'TO', name: 'Tocantins' },
];

export const STATE_NAMES: Record<string, string> = Object.fromEntries(
  BRAZIL_STATES.map((s) => [s.uf, s.name]),
);

const normalizeKey = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');

// Cidades conhecidas -> UF (capitais + principais cidades e as já cadastradas)
const CITY_TO_STATE_RAW: Record<string, string> = {
  // Capitais
  'rio branco': 'AC',
  maceio: 'AL',
  macapa: 'AP',
  manaus: 'AM',
  salvador: 'BA',
  fortaleza: 'CE',
  brasilia: 'DF',
  vitoria: 'ES',
  goiania: 'GO',
  'sao luis': 'MA',
  cuiaba: 'MT',
  'campo grande': 'MS',
  'belo horizonte': 'MG',
  belem: 'PA',
  'joao pessoa': 'PB',
  curitiba: 'PR',
  recife: 'PE',
  teresina: 'PI',
  'rio de janeiro': 'RJ',
  natal: 'RN',
  'porto alegre': 'RS',
  'porto velho': 'RO',
  'boa vista': 'RR',
  florianopolis: 'SC',
  'sao paulo': 'SP',
  aracaju: 'SE',
  palmas: 'TO',
  // Outras cidades
  'campo mourao': 'PR',
  maringa: 'PR',
  londrina: 'PR',
  cascavel: 'PR',
  'ponta grossa': 'PR',
  'foz do iguacu': 'PR',
  'sao jose dos pinhais': 'PR',
  toledo: 'PR',
  guarapuava: 'PR',
  paranavai: 'PR',
  umuarama: 'PR',
  cianorte: 'PR',
  goioere: 'PR',
  peabiru: 'PR',
  engenheiro: 'PR',
  querencia: 'MT',
  'querencia do norte': 'PR',
  itu: 'SP',
  campinas: 'SP',
  santos: 'SP',
  sorocaba: 'SP',
  'ribeirao preto': 'SP',
  'sao jose dos campos': 'SP',
  guarulhos: 'SP',
  osasco: 'SP',
  jundiai: 'SP',
  bauru: 'SP',
  piracicaba: 'SP',
  'santo andre': 'SP',
  'sao bernardo do campo': 'SP',
  uberlandia: 'MG',
  contagem: 'MG',
  'juiz de fora': 'MG',
  betim: 'MG',
  'niteroi': 'RJ',
  'duque de caxias': 'RJ',
  'nova iguacu': 'RJ',
  campos: 'RJ',
  caxias: 'RS',
  'caxias do sul': 'RS',
  pelotas: 'RS',
  canoas: 'RS',
  joinville: 'SC',
  blumenau: 'SC',
  chapeco: 'SC',
  itajai: 'SC',
  'feira de santana': 'BA',
  olinda: 'PE',
  caruaru: 'PE',
  jaboatao: 'PE',
  'aparecida de goiania': 'GO',
  anapolis: 'GO',
  dourados: 'MS',
  'varzea grande': 'MT',
  'rondonopolis': 'MT',
  sinop: 'MT',
  ananindeua: 'PA',
  santarem: 'PA',
  imperatriz: 'MA',
  'campina grande': 'PB',
  'juazeiro do norte': 'CE',
  caucaia: 'CE',
  parnamirim: 'RN',
  'mossoro': 'RN',
  arapiraca: 'AL',
  'vila velha': 'ES',
  serra: 'ES',
  cariacica: 'ES',
  'ji-parana': 'RO',
  araguaina: 'TO',
};

const CITY_TO_STATE: Record<string, string> = Object.fromEntries(
  Object.entries(CITY_TO_STATE_RAW).map(([k, v]) => [normalizeKey(k), v]),
);

/** Retorna a UF de uma cidade, ou null se desconhecida. */
export function getStateForCity(city: string): string | null {
  if (!city) return null;
  const key = normalizeKey(city);
  if (CITY_TO_STATE[key]) return CITY_TO_STATE[key];
  // Suporta formatos "Cidade - SP", "Cidade/SP", "Cidade (SP)"
  const match = city.match(/[-/(]\s*([A-Za-z]{2})\s*\)?\s*$/);
  if (match) {
    const uf = match[1].toUpperCase();
    if (STATE_NAMES[uf]) return uf;
  }
  return null;
}

/** Ordenação alfabética considerando acentos do português. */
export const sortPtBr = (a: string, b: string) =>
  a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });
