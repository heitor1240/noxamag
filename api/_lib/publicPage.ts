import type { Tables } from '../../src/integrations/supabase/types.js';
import { publicCompanyFaqs, type CompanyFaq } from '../../src/lib/companyFaq.js';
import { slugify } from '../../src/lib/slugify.js';
import {
  PROFILE_COVER_FOCUS_POSITION,
  getCompanyProfileCssText,
  normalizeCompanyProfileSettings,
  type ProfileSectionId,
} from '../../src/lib/companyProfileSettings.js';
import {
  formatBrazilianWhatsApp,
  normalizeBrazilianWhatsApp,
  whatsappUrl,
} from '../../src/lib/whatsapp.js';

/**
 * Renderização no servidor das páginas públicas.
 *
 * O Noxamag é uma SPA React/Vite: sem esta camada, o HTML inicial é uma
 * casca vazia e robôs de busca e de IA não enxergam a empresa. Aqui o
 * servidor busca os dados no Supabase (somente empresas ativas,
 * aprovadas e fora do plano demo) e injeta título, meta tags, dados
 * estruturados e o texto visível da página no HTML entregue. O conteúdo
 * é o mesmo que a pessoa vê quando o React assume a página — nada de
 * texto diferente para robô.
 */

export type PublicCompany = Tables<'companies'>;
export type PublicProduct = Tables<'company_products'>;

export const SITE_URL = 'https://www.noxamag.com';
export const PAID_PLANS = ['premium', 'pro', 'enterprise'];

/** Empresa que pode ser indexada e citada publicamente. */
export function isIndexableCompany(
  company: Pick<PublicCompany, 'is_active' | 'review_status' | 'plan_type'>,
): boolean {
  return (
    company.is_active === true &&
    company.review_status === 'approved' &&
    company.plan_type !== 'demo'
  );
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function jsonLdScript(data: unknown): string {
  // Escapa "<" para o JSON nunca fechar a tag <script> por acidente.
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

function truncate(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > maxLength ? `${clean.slice(0, maxLength - 3).trimEnd()}...` : clean;
}

function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
}

function socialLinks(company: PublicCompany): string[] {
  const social = company.social_media;
  if (!social || typeof social !== 'object' || Array.isArray(social)) return [];
  return Object.values(social)
    .map((value) => (typeof value === 'string' ? safeHttpUrl(value) : null))
    .filter((value): value is string => Boolean(value));
}

function companyCities(company: PublicCompany): string[] {
  const cities = [company.city, ...(company.cities || [])]
    .map((city) => city?.trim())
    .filter((city): city is string => Boolean(city));
  return [...new Set(cities)];
}

function companyServices(company: PublicCompany): string[] {
  const services = [company.subcategory, ...(company.subcategories || [])]
    .map((service) => service?.trim())
    .filter((service): service is string => Boolean(service));
  return [...new Set(services)];
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
}

export interface PageHead {
  title: string;
  description: string;
  canonicalUrl: string;
  imageUrl: string;
  robots: string;
  jsonLd: string[];
}

export interface RenderedPage {
  status: number;
  head: PageHead;
  bodyHtml: string;
}

function headTags(head: PageHead): string {
  return [
    `<title>${escapeHtml(head.title)}</title>`,
    `<meta name="description" content="${escapeHtml(head.description)}" />`,
    `<meta name="robots" content="${escapeHtml(head.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(head.canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="pt-BR" href="${escapeHtml(head.canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(head.canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(head.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(head.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${escapeHtml(head.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(head.imageUrl)}" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:site_name" content="NoxaMag" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(head.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(head.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(head.imageUrl)}" />`,
    ...head.jsonLd,
  ].join('\n    ');
}

/**
 * Injeta a página renderizada no shell da SPA (index.html do build),
 * substituindo título/meta genéricos e preenchendo o #root com o texto
 * real. Quando o React carrega, ele assume a mesma página.
 */
export function injectIntoShell(shellHtml: string, page: RenderedPage): string {
  const withoutGenericHead = shellHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>/gi, '')
    .replace(/<meta\s+name="googlebot"[^>]*>/gi, '')
    .replace(/<meta\s+name="bingbot"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/<link\s+rel="alternate"\s+hreflang=[^>]*>/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>/gi, '');

  const withHead = withoutGenericHead.replace(/<\/head>/i, `    ${headTags(page.head)}\n  </head>`);

  if (/<div id="root"><\/div>/.test(withHead)) {
    return withHead.replace(
      '<div id="root"></div>',
      `<div id="root" data-server-rendered="true">${page.bodyHtml}</div>`,
    );
  }

  return withHead.replace(
    /<body[^>]*>/i,
    (bodyTag) => `${bodyTag}\n    <div data-server-rendered="true">${page.bodyHtml}</div>`,
  );
}

/** Documento completo usado quando o shell do build não está acessível. */
export function renderStandaloneDocument(page: RenderedPage): string {
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    ${headTags(page.head)}
  </head>
  <body>
    <div data-server-rendered="true">${page.bodyHtml}</div>
  </body>
</html>
`;
}

function pageShell(mainHtml: string): string {
  return `<header><nav><a href="/">NoxaMag</a> · <a href="/planos">Planos</a> · <a href="/sobre">Sobre</a> · <a href="/contato">Contato</a></nav></header>
<main>
${mainHtml}
</main>
<footer><p>NoxaMag — guia de empresas e serviços locais.</p></footer>`;
}

export function renderNotFoundPage(path: string): RenderedPage {
  return {
    status: 404,
    head: {
      title: 'Página não encontrada | NoxaMag',
      description: 'A página que você procura não existe ou não está publicada no NoxaMag.',
      canonicalUrl: `${SITE_URL}${path}`,
      imageUrl: `${SITE_URL}/noxa-logo.svg`,
      robots: 'noindex, nofollow',
      jsonLd: [],
    },
    bodyHtml: pageShell(
      `<h1>Página não encontrada</h1>
<p>A página que você procura não existe ou não está publicada.</p>
<p><a href="/">Voltar para a página inicial</a></p>`,
    ),
  };
}

export function renderCompanyPage(
  company: PublicCompany,
  products: PublicProduct[],
  faqs: CompanyFaq[],
): RenderedPage {
  const pageUrl = `${SITE_URL}/${company.slug}`;
  const cityName = company.city?.trim() || '';
  const segmentName = company.segment?.trim() || '';
  const cities = companyCities(company);
  const services = companyServices(company);
  const imageUrl =
    safeHttpUrl(company.cover_url) || safeHttpUrl(company.image_url) || `${SITE_URL}/noxa-logo.svg`;
  const logoUrl = safeHttpUrl(company.logo_url);
  const profileSettings = normalizeCompanyProfileSettings(company.profile_settings);
  const summary = truncate(company.description || company.subtitle || '', 400);
  const title = `${company.title} | ${segmentName} em ${cityName} | NoxaMag`;
  const description = truncate(
    `${company.title} — ${segmentName} em ${cityName}. ${summary || 'Confira contato, serviços e informações da empresa no NoxaMag.'}`,
    160,
  );
  const visibleFaqs = publicCompanyFaqs(faqs);
  const visibleProducts = PAID_PLANS.includes(company.plan_type)
    ? products.filter((product) => product.is_active)
    : [];
  const categoryUrl = `${SITE_URL}/categoria/${slugify(segmentName)}/${slugify(cityName)}`;
  // Número inválido no banco não vira link nem telephone: link wa.me
  // quebrado em perfil pagante custa contato (auditoria 28/12/2026).
  const whatsappDigits = normalizeBrazilianWhatsApp(company.whatsapp_number);
  const whatsappLink = whatsappUrl(
    company.whatsapp_number,
    `Olá! Vi o perfil de vocês no NoxaMag e gostaria de mais informações.`,
  );

  const localBusiness: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${pageUrl}#business`,
    name: company.title,
    url: pageUrl,
    image: imageUrl,
    ...(company.description ? { description: truncate(company.description, 500) } : {}),
    ...(whatsappDigits ? { telephone: `+${whatsappDigits}` } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(company.address ? { streetAddress: company.address } : {}),
      addressLocality: cityName,
      addressCountry: 'BR',
    },
    ...(cities.length > 0
      ? { areaServed: cities.map((city) => ({ '@type': 'City', name: city })) }
      : {}),
    ...(services.length > 0
      ? {
          makesOffer: services.map((service) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: service },
          })),
        }
      : {}),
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
    ...(company.google_rating != null &&
    company.google_review_count != null &&
    company.google_review_count > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(company.google_rating),
            reviewCount: company.google_review_count,
          },
        }
      : {}),
    ...(socialLinks(company).length > 0 ? { sameAs: socialLinks(company) } : {}),
  };

  const jsonLd = [
    jsonLdScript(localBusiness),
    jsonLdScript({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: `${segmentName} em ${cityName}`,
          item: categoryUrl,
        },
        { '@type': 'ListItem', position: 3, name: company.title, item: pageUrl },
      ],
    }),
    jsonLdScript({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: pageUrl,
      inLanguage: 'pt-BR',
      isPartOf: { '@type': 'WebSite', name: 'NoxaMag', url: SITE_URL },
      mainEntity: { '@id': `${pageUrl}#business` },
    }),
  ];

  if (visibleFaqs.length > 0) {
    jsonLd.push(
      jsonLdScript({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: visibleFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      }),
    );
  }

  const sections: string[] = [
    `<nav aria-label="Você está aqui"><a href="/">Início</a> / <a href="${escapeHtml(categoryUrl)}">${escapeHtml(segmentName)} em ${escapeHtml(cityName)}</a> / ${escapeHtml(company.title)}</nav>`,
    `<h1>${escapeHtml(company.title)}</h1>`,
  ];

  if (company.subtitle?.trim()) {
    sections.push(`<p>${escapeHtml(company.subtitle.trim())}</p>`);
  }
  sections.push(
    `<p>${escapeHtml(segmentName)} em ${escapeHtml(cityName)}${cities.length > 1 ? ` · Atende também: ${escapeHtml(cities.slice(1).join(', '))}` : ''}</p>`,
  );
  if (company.google_rating != null) {
    const count =
      company.google_review_count != null
        ? ` (${company.google_review_count} ${company.google_review_count === 1 ? 'avaliação' : 'avaliações'})`
        : '';
    sections.push(
      `<p>Avaliação no Google: ${Number(company.google_rating).toFixed(1).replace('.', ',')}${count}</p>`,
    );
  }
  // CTA de WhatsApp no topo do perfil (auditoria A6): quem chega pela
  // busca ou pela IA chama a empresa sem rolar a página inteira. Só
  // aparece com número válido; a mensagem identifica a origem.
  if (whatsappLink) {
    sections.push(
      `<p><a href="${escapeHtml(whatsappLink)}" rel="noopener noreferrer">Chamar no WhatsApp</a></p>`,
    );
  }
  if (safeHttpUrl(company.cover_url) || safeHttpUrl(company.image_url)) {
    sections.push(
      `<img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(company.title)}" style="object-position: ${PROFILE_COVER_FOCUS_POSITION[profileSettings.coverFocus]};" />`,
    );
    if (logoUrl) {
      sections.push(
        `<img src="${escapeHtml(logoUrl)}" alt="Logo de ${escapeHtml(company.title)}" />`,
      );
    }
  }
  // Seções na ordem/visibilidade escolhidas pelo dono no painel. Seção
  // oculta ganha o atributo hidden (some do visual), mas o conteúdo
  // continua no HTML: descrição, serviços e contato são o que faz a
  // empresa ser encontrada pelo Google e pelas IAs.
  const profileSections: Partial<Record<ProfileSectionId, string>> = {};
  if (company.description?.trim()) {
    profileSections.description = `<section><h2>Sobre a empresa</h2><p>${escapeHtml(company.description.trim())}</p></section>`;
  }
  if (services.length > 0) {
    profileSections.services = `<section><h2>Serviços</h2><ul>${services
      .map((service) => `<li>${escapeHtml(service)}</li>`)
      .join('')}</ul></section>`;
  }
  if (visibleProducts.length > 0) {
    profileSections.products = `<section><h2>Produtos e serviços</h2><ul>${visibleProducts
      .map(
        (product) =>
          `<li><strong>${escapeHtml(product.name)}</strong>${product.price != null ? ` — ${escapeHtml(formatPrice(Number(product.price)))}` : ''}${product.description?.trim() ? `<br />${escapeHtml(product.description.trim())}` : ''}</li>`,
      )
      .join('')}</ul></section>`;
  }
  if (visibleFaqs.length > 0) {
    profileSections.faq = `<section><h2>Perguntas frequentes sobre ${escapeHtml(company.title)}</h2>${visibleFaqs
      .map(
        (faq) =>
          `<article><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></article>`,
      )
      .join('')}</section>`;
  }

  const contactItems: string[] = [];
  if (whatsappLink) {
    contactItems.push(
      `<li><a href="${escapeHtml(whatsappLink)}" rel="noopener noreferrer">Chamar no WhatsApp (${escapeHtml(formatBrazilianWhatsApp(company.whatsapp_number) ?? '')})</a></li>`,
    );
  }
  if (company.address?.trim()) {
    contactItems.push(`<li>Endereço: ${escapeHtml(company.address.trim())}</li>`);
  }
  const websiteUrl = safeHttpUrl(company.website_url);
  if (websiteUrl) {
    contactItems.push(
      `<li>Site: <a href="${escapeHtml(websiteUrl)}" rel="noopener noreferrer">${escapeHtml(websiteUrl)}</a></li>`,
    );
  }
  for (const link of socialLinks(company)) {
    contactItems.push(
      `<li><a href="${escapeHtml(link)}" rel="noopener noreferrer">${escapeHtml(link)}</a></li>`,
    );
  }
  if (contactItems.length > 0) {
    profileSections.contact = `<section><h2>Contato</h2><ul>${contactItems.join('')}</ul></section>`;
  }
  for (const sectionId of profileSettings.sectionOrder) {
    const sectionHtml = profileSections[sectionId];
    if (!sectionHtml) continue;
    sections.push(
      profileSettings.hiddenSections.includes(sectionId)
        ? sectionHtml.replace('<section', '<section hidden')
        : sectionHtml,
    );
  }
  sections.push(
    `<p><a href="${escapeHtml(categoryUrl)}">Mais empresas de ${escapeHtml(segmentName)} em ${escapeHtml(cityName)}</a></p>`,
  );

  return {
    status: 200,
    head: {
      title,
      description,
      canonicalUrl: pageUrl,
      imageUrl,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      jsonLd,
    },
    bodyHtml: pageShell(
      `<div data-profile-theme="${profileSettings.theme}" data-profile-hero="${profileSettings.heroLayout}" style="${escapeHtml(getCompanyProfileCssText(profileSettings))}">\n${sections.join('\n')}\n</div>`,
    ),
  };
}

export function renderCategoryPage(
  segmentSlug: string,
  citySlug: string,
  companies: PublicCompany[],
): RenderedPage {
  const canonicalUrl = `${SITE_URL}/categoria/${segmentSlug}/${citySlug}`;
  const indexable = companies.filter(isIndexableCompany);

  if (indexable.length === 0) {
    return renderNotFoundPage(`/categoria/${segmentSlug}/${citySlug}`);
  }

  const segmentName = indexable[0].segment?.trim() || segmentSlug.replace(/-/g, ' ');
  const cityName =
    companyCities(indexable[0]).find((city) => slugify(city) === citySlug) ||
    indexable[0].city?.trim() ||
    citySlug.replace(/-/g, ' ');
  const title = `Empresas de ${segmentName} em ${cityName} | NoxaMag`;
  const description = truncate(
    `Encontre ${indexable.length} ${indexable.length === 1 ? 'empresa' : 'empresas'} de ${segmentName} em ${cityName}. Consulte perfis, serviços, perguntas frequentes e contato direto pelo WhatsApp.`,
    160,
  );

  const jsonLd = [
    jsonLdScript({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `${segmentName} em ${cityName}`,
      description,
      numberOfItems: indexable.length,
      itemListElement: indexable.slice(0, 50).map((company, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'LocalBusiness',
          name: company.title,
          ...(company.subtitle ? { description: truncate(company.subtitle, 200) } : {}),
          url: `${SITE_URL}/${company.slug}`,
          ...(safeHttpUrl(company.image_url) ? { image: safeHttpUrl(company.image_url) } : {}),
          address: {
            '@type': 'PostalAddress',
            addressLocality: company.city || cityName,
            addressCountry: 'BR',
          },
        },
      })),
    }),
    jsonLdScript({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: `${segmentName} em ${cityName}`,
          item: canonicalUrl,
        },
      ],
    }),
  ];

  const list = indexable
    .map((company) => {
      const services = companyServices(company);
      return `<li><article><h2><a href="/${escapeHtml(company.slug)}">${escapeHtml(company.title)}</a></h2>${
        company.subtitle?.trim() ? `<p>${escapeHtml(company.subtitle.trim())}</p>` : ''
      }<p>${escapeHtml(company.segment)} em ${escapeHtml(company.city || cityName)}</p>${
        services.length > 0 ? `<p>Serviços: ${escapeHtml(services.join(', '))}</p>` : ''
      }</article></li>`;
    })
    .join('');

  return {
    status: 200,
    head: {
      title,
      description,
      canonicalUrl,
      imageUrl: `${SITE_URL}/noxa-logo.svg`,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      jsonLd,
    },
    bodyHtml: pageShell(
      `<nav aria-label="Você está aqui"><a href="/">Início</a> / ${escapeHtml(segmentName)} em ${escapeHtml(cityName)}</nav>
<h1>Empresas de ${escapeHtml(segmentName)} em ${escapeHtml(cityName)}</h1>
<p>${indexable.length} ${indexable.length === 1 ? 'empresa encontrada' : 'empresas encontradas'}.</p>
<ul>${list}</ul>`,
    ),
  };
}

const PLANS_INCLUDED = [
  'Perfil público da empresa, com página própria no NoxaMag',
  'Página legível por buscadores e assistentes de IA, incluída no sitemap do site',
  'Botão de WhatsApp no perfil, com mensagem já preenchida para o cliente',
  'Serviços, área atendida, endereço, horário de funcionamento e redes sociais',
  'Produtos e serviços com preço e foto, editáveis pelo painel',
  'Perguntas frequentes (FAQ) editáveis pelo painel, exibidas no perfil',
  'Galeria de fotos da empresa',
  'Painel para a própria empresa atualizar as informações quando quiser',
];

const PLANS_FAQ = [
  {
    question: 'Para que tipo de empresa o NoxaMag serve?',
    answer:
      'Para qualquer categoria e tamanho: do vendedor autônomo que atende pelo WhatsApp à loja física. O perfil reúne o que o cliente precisa para encontrar e chamar a empresa.',
  },
  {
    question: 'Como a empresa aparece nas buscas e nas IAs?',
    answer:
      'Cada perfil aprovado é publicado como página completa, com título, descrição, serviços e contato em texto que buscadores e assistentes de IA conseguem ler e citar, e entra no sitemap do NoxaMag. Isso não garante posição em nenhuma busca, mas é a base para a empresa ser encontrada.',
  },
  {
    question: 'Preciso ter site próprio?',
    answer:
      'Não. O perfil no NoxaMag funciona como a página pública da empresa, com contato direto pelo WhatsApp. Se já tiver site e redes sociais, eles também podem ser exibidos no perfil.',
  },
  {
    question: 'Quem atualiza as informações do perfil?',
    answer:
      'A própria empresa, pelo painel: descrição, serviços, produtos, fotos, horário e perguntas frequentes podem ser editados a qualquer momento.',
  },
];

/**
 * Página pública de planos (/planos), com o mesmo conteúdo da página
 * React (src/pages/Plans.tsx): assinatura única de R$ 100/mês e só
 * recursos que o produto já entrega.
 */
export function renderPlansPage(): RenderedPage {
  const title = 'Planos e preço | NoxaMag';
  const description =
    'Assinatura do NoxaMag por R$ 100/mês: perfil público da sua empresa legível por buscadores e IAs, botão de WhatsApp, produtos e FAQ editável pelo painel.';
  const canonicalUrl = `${SITE_URL}/planos`;

  const jsonLd = [
    jsonLdScript({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: canonicalUrl,
      inLanguage: 'pt-BR',
      isPartOf: { '@type': 'WebSite', name: 'NoxaMag', url: SITE_URL },
    }),
    jsonLdScript({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: PLANS_FAQ.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    }),
  ];

  const body = [
    '<h1>Sua empresa aparecendo quando o cliente procura</h1>',
    '<p>Quando alguém busca no Google ou pergunta para uma IA por uma empresa da sua categoria na sua cidade, o NoxaMag coloca o perfil do seu negócio nessa conversa, com contato direto pelo WhatsApp.</p>',
    '<section><h2>Assinatura NoxaMag — R$ 100/mês</h2>',
    '<p>Um único plano, para qualquer categoria e tamanho de empresa. O que está incluído:</p>',
    `<ul>${PLANS_INCLUDED.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`,
    '<p><a href="/cadastro">Cadastre sua empresa</a></p>',
    '<p>O cadastro cria sua conta e o perfil da empresa para edição no painel. A publicação passa por aprovação.</p></section>',
    '<section><h2>Perguntas frequentes</h2>',
    ...PLANS_FAQ.map(
      (item) =>
        `<article><h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p></article>`,
    ),
    '</section>',
  ].join('\n');

  return {
    status: 200,
    head: {
      title,
      description,
      canonicalUrl,
      imageUrl: `${SITE_URL}/noxa-logo.svg`,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      jsonLd,
    },
    bodyHtml: pageShell(body),
  };
}

export function renderHomePage(companies: PublicCompany[]): RenderedPage {
  const indexable = companies.filter(isIndexableCompany);
  const cities = [...new Set(indexable.flatMap((company) => companyCities(company)))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  );
  const segments = [
    ...new Set(
      indexable
        .map((company) => company.segment?.trim())
        .filter((segment): segment is string => Boolean(segment)),
    ),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const categoryLinks = new Map<string, string>();
  for (const company of indexable) {
    for (const city of companyCities(company)) {
      const url = `/categoria/${slugify(company.segment)}/${slugify(city)}`;
      categoryLinks.set(url, `${company.segment} em ${city}`);
    }
  }

  const title = 'NoxaMag | Encontre empresas e serviços perto de você';
  const description =
    'Encontre empresas e serviços por categoria e cidade. Consulte perfis, serviços, perguntas frequentes, localização e contato direto pelo WhatsApp.';

  const sections = [
    '<h1>Encontre as melhores empresas</h1>',
    '<p>Descubra serviços de qualidade com contato direto via WhatsApp. Sua próxima escolha certa está aqui.</p>',
  ];

  if (indexable.length > 0) {
    sections.push(
      `<p>${indexable.length} ${indexable.length === 1 ? 'empresa' : 'empresas'} · ${cities.length} ${cities.length === 1 ? 'cidade' : 'cidades'} · ${segments.length} ${segments.length === 1 ? 'categoria' : 'categorias'}</p>`,
    );
    sections.push(
      `<section><h2>Empresas em destaque</h2><ul>${indexable
        .slice(0, 30)
        .map(
          (company) =>
            `<li><article><h3><a href="/${escapeHtml(company.slug)}">${escapeHtml(company.title)}</a></h3><p>${escapeHtml(company.segment)} em ${escapeHtml(company.city || '')}</p>${company.subtitle?.trim() ? `<p>${escapeHtml(company.subtitle.trim())}</p>` : ''}</article></li>`,
        )
        .join('')}</ul></section>`,
    );
    if (categoryLinks.size > 0) {
      sections.push(
        `<section><h2>Categorias por cidade</h2><ul>${[...categoryLinks.entries()]
          .map(([url, label]) => `<li><a href="${escapeHtml(url)}">${escapeHtml(label)}</a></li>`)
          .join('')}</ul></section>`,
      );
    }
  }

  return {
    status: 200,
    head: {
      title,
      description,
      canonicalUrl: `${SITE_URL}/`,
      imageUrl: `${SITE_URL}/noxa-logo.svg`,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      jsonLd: [
        jsonLdScript({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'NoxaMag',
          url: SITE_URL,
          description,
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${SITE_URL}/?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
          },
        }),
      ],
    },
    bodyHtml: pageShell(sections.join('\n')),
  };
}
