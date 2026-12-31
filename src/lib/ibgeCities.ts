export interface IbgeCity {
  id: number;
  name: string;
  uf: string;
}
interface IbgeMunicipio {
  id: number;
  nome: string;
  microrregiao?: { mesorregiao?: { UF?: { sigla?: string } } };
  'regiao-imediata'?: { 'regiao-intermediaria'?: { UF?: { sigla?: string } } };
}
export const normalizeCityName = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
export function parseIbgeCities(data: unknown): IbgeCity[] {
  if (!Array.isArray(data)) return [];
  return data.flatMap((item) => {
    const city = item as IbgeMunicipio;
    const uf =
      city.microrregiao?.mesorregiao?.UF?.sigla ??
      city['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla ??
      '';
    return typeof city.id === 'number' && typeof city.nome === 'string'
      ? [{ id: city.id, name: city.nome, uf }]
      : [];
  });
}
export function filterIbgeCities(cities: IbgeCity[], query: string, limit = 8): IbgeCity[] {
  const normalized = normalizeCityName(query);
  if (normalized.length < 2) return [];
  return cities
    .filter((city) => normalizeCityName(city.name).includes(normalized))
    .sort(
      (a, b) =>
        Number(normalizeCityName(b.name).startsWith(normalized)) -
          Number(normalizeCityName(a.name).startsWith(normalized)) ||
        a.name.localeCompare(b.name, 'pt-BR'),
    )
    .slice(0, limit);
}
export function canonicalIbgeCity(cities: IbgeCity[], value: string): string | null {
  const matches = cities.filter(
    (city) => normalizeCityName(city.name) === normalizeCityName(value),
  );
  return matches.length === 1 ? matches[0].name : null;
}
let cache: Promise<IbgeCity[]> | null = null;
export function loadIbgeCities(): Promise<IbgeCity[]> {
  cache ??= fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios?orderBy=nome')
    .then(async (response) => {
      if (!response.ok) throw new Error('IBGE indisponível');
      return parseIbgeCities(await response.json());
    })
    .catch((error) => {
      cache = null;
      throw error;
    });
  return cache;
}
