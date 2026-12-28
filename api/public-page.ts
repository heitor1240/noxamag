import { createClient } from '@supabase/supabase-js';
import type { Database } from '../src/integrations/supabase/types.js';
import { slugify } from '../src/lib/slugify.js';
import type { ApiRequest, ApiResponse } from './_lib/auth.js';
import {
  injectIntoShell,
  isIndexableCompany,
  renderCategoryPage,
  renderCompanyPage,
  renderHomePage,
  renderPlansPage,
  renderNotFoundPage,
  renderStandaloneDocument,
  type PublicCompany,
  type RenderedPage,
} from './_lib/publicPage.js';

/**
 * Páginas públicas renderizadas no servidor (home, categoria/cidade e
 * perfil da empresa), ligadas pelas rewrites do vercel.json.
 *
 * Os dados vêm do Supabase com a chave pública (anon), respeitando as
 * políticas RLS: só empresas ativas, aprovadas e fora do plano demo são
 * entregues como conteúdo indexável. Empresa inexistente, pendente,
 * rejeitada, inativa ou demo responde 404 com noindex — o shell da SPA
 * continua incluído para a navegação de pessoas não quebrar.
 *
 * Variáveis esperadas na Vercel (já usadas pelo sitemap e pela API):
 * SUPABASE_URL e SUPABASE_ANON_KEY (ou as VITE_* equivalentes).
 */

const RESERVED_SLUGS = new Set([
  'auth',
  'contato',
  'sobre',
  'privacidade',
  'termos',
  'planos',
  'dashboard',
  'cadastro',
  'painel',
  'categoria',
  'api',
  'assets',
  'index.html',
  'robots.txt',
  'sitemap.xml',
  'llms.txt',
  'manifest.json',
  'sw.js',
]);

function createPublicSupabase() {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) return null;

  return createClient<Database>(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function fetchIndexableCompanies(
  supabase: NonNullable<ReturnType<typeof createPublicSupabase>>,
): Promise<PublicCompany[]> {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('is_active', true)
    .eq('review_status', 'approved')
    .neq('plan_type', 'demo')
    .order('display_order', { ascending: true })
    .limit(500);

  if (error) throw error;
  return (data || []).filter(isIndexableCompany);
}

async function renderPath(path: string): Promise<RenderedPage> {
  // Planos é conteúdo institucional: não depende do banco.
  if (path === '/planos') return renderPlansPage();

  const supabase = createPublicSupabase();
  if (!supabase) {
    // Sem configuração do Supabase no servidor, a home continua de pé
    // com o conteúdo institucional; perfis respondem como não
    // encontrados em vez de expor a casca vazia como se fosse a empresa.
    return path === '/' ? renderHomePage([]) : renderNotFoundPage(path);
  }

  if (path === '/') {
    return renderHomePage(await fetchIndexableCompanies(supabase));
  }

  const categoryMatch = path.match(/^\/categoria\/([^/]+)\/([^/]+)\/?$/);
  if (categoryMatch) {
    const [, segmentSlug, citySlug] = categoryMatch;
    const companies = await fetchIndexableCompanies(supabase);
    const matching = companies.filter(
      (company) =>
        slugify(company.segment || '') === segmentSlug &&
        [company.city, ...(company.cities || [])].some(
          (city) => city && slugify(city) === citySlug,
        ),
    );
    return renderCategoryPage(segmentSlug, citySlug, matching);
  }

  const slugMatch = path.match(/^\/([^/]+)\/?$/);
  if (slugMatch && !RESERVED_SLUGS.has(slugMatch[1])) {
    const slug = decodeURIComponent(slugMatch[1]);
    const { data: company, error } = await supabase
      .from('companies')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .eq('review_status', 'approved')
      .neq('plan_type', 'demo')
      .maybeSingle();

    if (error) throw error;
    if (!company || !isIndexableCompany(company)) return renderNotFoundPage(path);

    const [productsResult, faqsResult] = await Promise.all([
      supabase
        .from('company_products')
        .select('*')
        .eq('company_id', company.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('company_faqs')
        .select('*')
        .eq('company_id', company.id)
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: true })
        .limit(20),
    ]);

    // Produtos/FAQ indisponíveis (ex.: migração ainda não aplicada) não
    // derrubam o perfil: a página sai sem essas seções.
    return renderCompanyPage(
      company,
      productsResult.error ? [] : productsResult.data || [],
      faqsResult.error ? [] : faqsResult.data || [],
    );
  }

  return renderNotFoundPage(path);
}

async function fetchShell(req: ApiRequest): Promise<string | null> {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!host || typeof host !== 'string') return null;

  const protocol =
    typeof req.headers['x-forwarded-proto'] === 'string'
      ? req.headers['x-forwarded-proto']
      : 'https';

  try {
    const response = await fetch(`${protocol}://${host}/index.html`, {
      headers: { 'x-noxamag-shell': '1' },
    });
    if (!response.ok) return null;
    const html = await response.text();
    // O shell válido é o index.html do build: tem #root vazio e os
    // assets da SPA. Se vier uma página já renderizada, descarta para
    // não duplicar conteúdo nem entrar em loop.
    if (!html.includes('<div id="root"></div>') || html.includes('data-server-rendered')) {
      return null;
    }
    return html;
  } catch {
    return null;
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const path = url.searchParams.get('path') || url.pathname;

  let page: RenderedPage;
  try {
    page = await renderPath(path);
  } catch (error) {
    console.error('Public page rendering failed:', error);
    page =
      path === '/'
        ? renderHomePage([])
        : { ...renderNotFoundPage(path), status: 503 };
  }

  const shell = await fetchShell(req);
  const html = shell ? injectIntoShell(shell, page) : renderStandaloneDocument(page);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    page.status === 200
      ? 'public, s-maxage=300, stale-while-revalidate=86400'
      : 'public, s-maxage=60, stale-while-revalidate=300',
  );
  res.status(page.status);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.end(html);
}
