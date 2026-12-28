import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

type Route = { src?: string; dest?: string; handle?: string };
type Rewrite = { source: string; destination: string };

const vercel = JSON.parse(
  readFileSync(join(process.cwd(), 'vercel.json'), 'utf8'),
) as { routes: Route[]; rewrites: Rewrite[] };

describe('vercel.json routing', () => {
  it('serve a home pela função pública antes do filesystem', () => {
    // Rewrites rodam depois do filesystem: na rota "/", o index.html
    // estático tem precedência e robôs recebem a casca vazia da SPA.
    // A rota legada em `routes` é avaliada antes dos arquivos.
    expect(vercel.routes[0]).toEqual({
      src: '/',
      dest: '/api/public-page?path=/',
    });
    expect(vercel.routes[1]).toEqual({ handle: 'filesystem' });
  });

  it('mantém categoria, perfil e fallback da SPA nas rewrites', () => {
    const destinations = vercel.rewrites.map((rewrite) => rewrite.destination);
    expect(destinations).toContain('/api/public-page?path=/categoria/$1/$2');
    expect(destinations).toContain('/api/public-page?path=/$1');
    expect(destinations).toContain('/index.html');
    expect(vercel.rewrites.map((rewrite) => rewrite.source)).not.toContain('/');
    // Páginas institucionais não podem cair na rota de perfil de empresa.
    const profileSource = vercel.rewrites.find(
      (rewrite) => rewrite.destination === '/api/public-page?path=/$1',
    )?.source;
    expect(profileSource).toContain('privacidade$');
    expect(profileSource).toContain('termos$');
    expect(profileSource).toContain('planos$');
    expect(destinations).toContain('/api/public-page?path=/planos');
  });
});
