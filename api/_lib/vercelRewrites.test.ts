import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

type Rewrite = { source: string; destination: string };

const vercel = JSON.parse(
  readFileSync(join(process.cwd(), 'vercel.json'), 'utf8'),
) as { rewrites: { beforeFiles: Rewrite[]; afterFiles: Rewrite[] } };

describe('vercel.json rewrites', () => {
  it('serve home, categoria e perfil pela função pública antes dos arquivos', () => {
    // Sem beforeFiles, o index.html estático tem precedência na rota "/"
    // e robôs recebem a casca vazia da SPA em vez da home renderizada.
    const sources = vercel.rewrites.beforeFiles.map((rewrite) => rewrite.source);
    expect(sources).toContain('/');
    for (const rewrite of vercel.rewrites.beforeFiles) {
      expect(rewrite.destination).toContain('/api/public-page');
    }
  });

  it('mantém o fallback da SPA depois dos arquivos', () => {
    expect(vercel.rewrites.afterFiles).toEqual([
      expect.objectContaining({ destination: '/index.html' }),
    ]);
  });
});
