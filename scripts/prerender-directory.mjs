import { createClient } from '@supabase/supabase-js';
import { loadEnv } from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(projectRoot, 'dist');
const env = loadEnv('production', projectRoot, '');
const SITE_URL = (process.env.SITE_URL || env.SITE_URL || 'https://www.noxamag.com').replace(
  /\/+$/,
  '',
);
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
const COMPANY_COLUMNS =
  'slug, title, subtitle, description, image_url, city, cities, segment, subcategory, subcategories, website_url, whatsapp_number, address, latitude, longitude, is_24h, social_media';
const RESERVED_SLUGS = new Set([
  'auth',
  'contato',
  'sobre',
  'dashboard',
  'cadastro',
  'painel',
  'categoria',
]);

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function slugify(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function normalize(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function safeHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value) ? value : undefined;
}

function truncateDescription(value) {
  const normalized = String(value || '')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized.length > 160 ? `${normalized.slice(0, 157).trimEnd()}...` : normalized;
}

function replaceMeta(html, attribute, name, content) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<meta\\s+${attribute}="${escapedName}"[^>]*>`, 'i');
  return html.replace(pattern, `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`);
}

function createPage(template, { title, description, canonical, image, jsonLd, content }) {
  let html = template.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = replaceMeta(html, 'name', 'description', description);
  html = replaceMeta(html, 'property', 'og:title', title);
  html = replaceMeta(html, 'property', 'og:description', description);
  html = replaceMeta(html, 'property', 'og:url', canonical);
  html = replaceMeta(html, 'property', 'og:image', image);
  html = replaceMeta(html, 'name', 'twitter:title', title);
  html = replaceMeta(html, 'name', 'twitter:description', description);
  html = replaceMeta(html, 'name', 'twitter:image', image);
  html = html.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
  );
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="pt-BR"[^>]*>/i,
    `<link rel="alternate" hreflang="pt-BR" href="${escapeHtml(canonical)}" />`,
  );
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="x-default"[^>]*>/i,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(canonical)}" />`,
  );

  const structuredData = jsonLd
    .map((schema) => `<script type="application/ld+json">${safeJson(schema)}</script>`)
    .join('\n');
  html = html.replace('</head>', `${structuredData}\n</head>`);
  return html.replace(
    '<div id="root"></div>',
    `<div id="seo-fallback">${content}</div>\n    <div id="root"></div>`,
  );
}

function createNoIndexPage(template, route, title, description) {
  let html = template.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = replaceMeta(html, 'name', 'description', description);
  html = replaceMeta(html, 'name', 'robots', 'noindex, nofollow');
  html = replaceMeta(html, 'property', 'og:title', title);
  html = replaceMeta(html, 'property', 'og:description', description);
  html = replaceMeta(html, 'property', 'og:url', `${SITE_URL}/${route}`);
  html = replaceMeta(html, 'name', 'twitter:title', title);
  html = replaceMeta(html, 'name', 'twitter:description', description);
  return html
    .replace(/<link\s+rel="canonical"[^>]*>/i, '')
    .replace(/<link\s+rel="alternate"[^>]*>/gi, '');
}

function validPublicCompany(company) {
  return (
    typeof company.slug === 'string' &&
    /^[a-z0-9-]+$/.test(company.slug) &&
    !RESERVED_SLUGS.has(company.slug)
  );
}

function companySchema(company, pageUrl) {
  const image = safeHttpUrl(company.image_url);
  const socialLinks = Object.values(company.social_media || {}).filter(
    (url) => typeof url === 'string' && /^https?:\/\//i.test(url),
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${pageUrl}#business`,
    name: company.title,
    url: safeHttpUrl(company.website_url) || pageUrl,
    ...(image ? { image } : {}),
    ...(company.description || company.subtitle
      ? { description: company.description || company.subtitle }
      : {}),
    ...(company.whatsapp_number ? { telephone: company.whatsapp_number } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(company.address ? { streetAddress: company.address } : {}),
      ...(company.city ? { addressLocality: company.city } : {}),
      addressCountry: 'BR',
    },
    ...(company.latitude != null && company.longitude != null
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: company.latitude,
            longitude: company.longitude,
          },
        }
      : {}),
    ...(company.is_24h
      ? {
          openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '00:00',
            closes: '23:59',
          },
        }
      : {}),
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
  };
}

function companyPage(company) {
  const pageUrl = `${SITE_URL}/${company.slug}`;
  const categoryUrl = `${SITE_URL}/categoria/${slugify(company.segment)}/${slugify(company.city)}`;
  const pageTitle = `${company.title} | ${company.segment} em ${company.city} | NoxaMag`;
  const summary = String(company.description || company.subtitle || '')
    .replace(/\s+/g, ' ')
    .trim();
  const pageDescription = truncateDescription(
    `${company.title} - ${company.segment} em ${company.city}. ${
      summary || `Confira contato e informações de ${company.title} na NoxaMag.`
    }`,
  );
  const image = safeHttpUrl(company.image_url) || `${SITE_URL}/noxa-logo.svg`;
  const companyImage = safeHttpUrl(company.image_url);
  const websiteUrl = safeHttpUrl(company.website_url);
  const whatsappNumber = String(company.whatsapp_number || '').replace(/\D/g, '');
  const content = `
    <main>
      <nav aria-label="Breadcrumb"><a href="/">Início</a> / <a href="${escapeHtml(categoryUrl)}">${escapeHtml(company.segment)} em ${escapeHtml(company.city)}</a></nav>
      <article>
        <h1>${escapeHtml(company.title)}</h1>
        <p>${escapeHtml(company.subtitle)}</p>
        <p><strong>Categoria:</strong> ${escapeHtml(company.segment)} · <strong>Cidade:</strong> ${escapeHtml(company.city)}</p>
        ${company.address ? `<p><strong>Endereço:</strong> ${escapeHtml(company.address)}</p>` : ''}
        ${summary ? `<p>${escapeHtml(summary)}</p>` : ''}
        ${companyImage ? `        <img src="${escapeHtml(companyImage)}" alt="${escapeHtml(company.title)}" loading="eager" fetchpriority="high" decoding="async" width="640" />` : ''}
        ${whatsappNumber ? `<p><a href="https://wa.me/${whatsappNumber}" rel="nofollow">Entrar em contato pelo WhatsApp</a></p>` : ''}
        ${websiteUrl ? `<p><a href="${escapeHtml(websiteUrl)}" rel="nofollow noopener noreferrer">Visitar site</a></p>` : ''}
      </article>
    </main>`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: `${company.segment} em ${company.city}`,
        item: categoryUrl,
      },
      { '@type': 'ListItem', position: 3, name: company.title, item: pageUrl },
    ],
  };

  return {
    title: pageTitle,
    description: pageDescription,
    canonical: pageUrl,
    image,
    jsonLd: [companySchema(company, pageUrl), breadcrumbSchema],
    content,
  };
}

function categoryPage(segment, city, companies) {
  const segmentSlug = slugify(segment);
  const citySlug = slugify(city);
  const canonical = `${SITE_URL}/categoria/${segmentSlug}/${citySlug}`;
  const title = `Empresas de ${segment} em ${city} | NoxaMag`;
  const description = truncateDescription(
    `Encontre ${companies.length} empresas de ${segment} em ${city}. Consulte perfis, informações e formas de contato com negócios locais.`,
  );
  const content = `
    <main>
      <nav aria-label="Breadcrumb"><a href="/">Início</a> / ${escapeHtml(segment)} / ${escapeHtml(city)}</nav>
      <h1>${escapeHtml(segment)} em ${escapeHtml(city)}</h1>
      <p>${companies.length} empresas encontradas em ${escapeHtml(city)}.</p>
      <ul>
        ${companies
          .map(
            (company) => `
              <li>
                <a href="/${escapeHtml(company.slug)}">
                  ${safeHttpUrl(company.image_url) ? `<img src="${escapeHtml(safeHttpUrl(company.image_url))}" alt="" loading="lazy" decoding="async" width="240" />` : ''}
                  <h2>${escapeHtml(company.title)}</h2>
                </a>
                <p>${escapeHtml(company.subtitle)}</p>
                <p>${escapeHtml(company.city)}</p>
              </li>`,
          )
          .join('')}
      </ul>
    </main>`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${segment} em ${city}`,
    description,
    numberOfItems: companies.length,
    itemListElement: companies.slice(0, 10).map((company, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'LocalBusiness',
        name: company.title,
        description: company.subtitle,
        url: `${SITE_URL}/${company.slug}`,
        ...(safeHttpUrl(company.image_url) ? { image: safeHttpUrl(company.image_url) } : {}),
        address: {
          '@type': 'PostalAddress',
          addressLocality: company.city,
          addressCountry: 'BR',
        },
      },
    })),
  };

  return {
    title,
    description,
    canonical,
    image: `${SITE_URL}/noxa-logo.svg`,
    jsonLd: [jsonLd],
    content,
  };
}

async function main() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.warn(
      '[prerender] Supabase environment variables not found; route-specific HTML was not generated.',
    );
    return;
  }

  const template = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  const { data, error } = await supabase
    .from('companies')
    .select(COMPANY_COLUMNS)
    .eq('is_active', true)
    .eq('review_status', 'approved');

  if (error) throw error;

  const companies = (data || []).filter(validPublicCompany);
  const pages = new Map();
  const categories = new Map();

  for (const company of companies) {
    pages.set(company.slug, companyPage(company));

    if (!company.segment) continue;
    for (const city of new Set([company.city, ...(company.cities || [])].filter(Boolean))) {
      const segmentSlug = slugify(company.segment);
      const citySlug = slugify(city);
      if (!segmentSlug || !citySlug) continue;
      const categoryKey = `${normalize(company.segment)}|${normalize(city)}`;
      const category = categories.get(categoryKey) || {
        segment: company.segment,
        city,
        companies: [],
      };
      if (!category.companies.some((entry) => entry.slug === company.slug)) {
        category.companies.push(company);
      }
      categories.set(categoryKey, category);
    }
  }

  for (const category of categories.values()) {
    const categoryData = categoryPage(category.segment, category.city, category.companies);
    pages.set(`categoria/${slugify(category.segment)}/${slugify(category.city)}`, categoryData);
  }

  for (const [route, page] of pages) {
    const outputPath = path.join(distDir, ...route.split('/'), 'index.html');
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, createPage(template, page), 'utf8');
  }

  const noIndexPages = [
    [
      'auth',
      'Entrar ou criar conta | NoxaMag',
      'Acesse sua conta ou crie um perfil de empresa na NoxaMag.',
    ],
    ['auth/callback', 'Concluindo acesso | NoxaMag', 'Concluindo seu acesso à NoxaMag.'],
    ['dashboard', 'Painel administrativo | NoxaMag', 'Área administrativa da NoxaMag.'],
    ['cadastro', 'Cadastre sua empresa | NoxaMag', 'Cadastre sua empresa no diretório NoxaMag.'],
    ['painel', 'Painel da empresa | NoxaMag', 'Gerencie o perfil da sua empresa na NoxaMag.'],
  ];

  for (const [route, title, description] of noIndexPages) {
    const outputPath = path.join(distDir, ...route.split('/'), 'index.html');
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, createNoIndexPage(template, route, title, description), 'utf8');
  }

  console.log(
    `[prerender] Generated ${companies.length} company pages, ${categories.size} category pages, and ${noIndexPages.length} noindex pages.`,
  );
}

main().catch((error) => {
  console.error('[prerender] Failed to generate route HTML:', error);
  process.exitCode = 1;
});
