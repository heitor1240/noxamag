import { describe, expect, it } from 'vitest';
import { canonicalIbgeCity, filterIbgeCities, parseIbgeCities } from './ibgeCities';
const cities = parseIbgeCities([
  { id: 4104303, nome: 'Campo Mourão', microrregiao: { mesorregiao: { UF: { sigla: 'PR' } } } },
  { id: 3550308, nome: 'São Paulo', microrregiao: { mesorregiao: { UF: { sigla: 'SP' } } } },
]);
describe('cidades IBGE', () => {
  it('busca sem acento e mantém grafia oficial', () => {
    expect(filterIbgeCities(cities, 'campo mourao')[0]).toEqual({
      id: 4104303,
      name: 'Campo Mourão',
      uf: 'PR',
    });
    expect(canonicalIbgeCity(cities, 'sao paulo')).toBe('São Paulo');
  });
});
