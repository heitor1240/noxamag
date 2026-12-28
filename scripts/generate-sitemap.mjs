import { createClient } from '@supabase/supabase-js';
import { loadEnv } from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const publicDir = path.join(projectRoot, 'public');
const sitemapPath = path.join(publicDir, 'sitemap.xml');

const env = loadEnv('production', projectRoot, '');
const SITE_URL = process.env.SITE_URL || env.SITE_URL || 'https://www.noxamag.com';
const SUPABASE_URL =
  process.env.SUPABASE_URL ||
  env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  env.VITE_SUPABASE_URL;
const SUPABASE_KEY =
  process.env.SUPABASE_ANON_KEY ||
  env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.VITE_SUPABASE_PUBLISHABLE_KEY;

async function fetchCompanies() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.warn('[sitemap] SUPABASE env vars not found. Generating static sitemap only.');
    return [];
  }
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    // Somente empresas publicáveis entram no sitemap: ativas, aprovadas
    // e fora do plano demo. Categorias são derivadas dessas empresas,
    // então categoria sem empresa real nunca é listada.
    const { data, error } = await supabase
      .from('companies')
      .select('slug, updated_at, is_active, review_status, plan_type, city, cities, segment')
      .eq('is_active', true)
      .eq('review_status', 'approved')
      .neq('plan_type', 'demo');
    if (error) {
      console.warn('[sitemap] Supabase error:', error.message);
      return [];
    }
    const seenSlugs = new Set();
    return (data || []).filter((c) => {
      if (!c.slug || seenSlugs.has(c.slug)) return false;
      seenSlugs.add(c.slug);
      return true;
    });
  } catch (e) {
    console.warn('[sitemap] Unexpected error fetching companies:', e?.message || e);
    return [];
  }
}

function toDateStr(d) {
  try {
    const date = d ? new Date(d) : new Date();
    return date.toISOString();
  } catch {
    return new Date().toISOString();
  }
}

function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function buildSitemap() {
  const companies = await fetchCompanies();

  const staticUrls = [
    { loc: `${SITE_URL}/`, changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE_URL}/planos`, changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_URL}/sobre`, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_URL}/contato`, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_URL}/privacidade`, changefreq: 'yearly', priority: '0.3' },
    { loc: `${SITE_URL}/termos`, changefreq: 'yearly', priority: '0.3' },
  ];

  const companyUrls = companies.map((c) => ({
    loc: `${SITE_URL}/${c.slug}`,
    changefreq: 'weekly',
    priority: '0.8',
    lastmod: toDateStr(c.updated_at),
  }));

  const categoryUrls = [];
  const seenCats = new Set();
  for (const c of companies) {
    if (!c.segment) continue;
    const seg = slugify(c.segment);
    const companyCities = new Set([c.city, ...(c.cities || [])].filter(Boolean));
    for (const companyCity of companyCities) {
      const city = slugify(companyCity);
      if (!city) continue;
      const loc = `${SITE_URL}/categoria/${seg}/${city}`;
      if (!seenCats.has(loc)) {
        seenCats.add(loc);
        categoryUrls.push({
          loc,
          changefreq: 'weekly',
          priority: '0.7',
        });
      }
    }
  }

  const allUrls = [...staticUrls, ...categoryUrls, ...companyUrls];

  const escapeXml = (value) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const urlset = allUrls
    .map((u) => {
      const parts = [
        `<loc>${escapeXml(u.loc)}</loc>`,
        u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : '',
        `<changefreq>${u.changefreq}</changefreq>`,
        `<priority>${u.priority}</priority>`,
      ].filter(Boolean);
      return `  <url>\n    ${parts.join('\n    ')}\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlset}\n</urlset>\n`;

  await fs.mkdir(publicDir, { recursive: true });
  await fs.writeFile(sitemapPath, xml, 'utf8');
  console.log(`[sitemap] Generated ${allUrls.length} URLs -> ${path.relative(projectRoot, sitemapPath)}`);
}

buildSitemap().catch((e) => {
  console.error('[sitemap] Failed:', e);
  process.exitCode = 1;
});

