import { describe, expect, it } from 'vitest';
import {
  escapeHtml,
  injectIntoShell,
  isIndexableCompany,
  renderCategoryPage,
  renderCompanyPage,
  renderHomePage,
  renderPlansPage,
  type PublicCompany,
} from './publicPage';

function makeCompany(overrides: Partial<PublicCompany> = {}): PublicCompany {
  return {
    id: 'company-1',
    title: 'GG Jardinagem',
    subtitle: 'Jardinagem e paisagismo',
    description: 'Manutenção de jardins, poda de árvores e limpeza de terrenos.',
    image_url: 'https://example.com/gg.jpg',
    rating: 5,
    whatsapp_number: '5544997478142',
    city: 'Campo Mourão',
    cities: ['Campo Mourão', 'Peabiru'],
    segment: 'Jardinagem',
    subcategory: 'Poda de árvores',
    subcategories: ['Limpeza de terreno'],
    website_url: null,
    google_review_url: null,
    google_rating: null,
    google_review_count: null,
    google_rating_updated_at: null,
    address: 'Rua das Flores, 123',
    business_hours: null,
    social_media: { instagram: 'https://instagram.com/jardinagemgg' },
    is_active: true,
    is_24h: false,
    keywords: [],
    slug: 'gg-jardinagem',
    display_order: 0,
    latitude: null,
    longitude: null,
    created_at: '2026-12-01T00:00:00.000Z',
    updated_at: '2026-12-18T00:00:00.000Z',
    plan_type: 'premium',
    profile_settings: {},
    gallery_items: [],
    review_status: 'approved',
    rejection_reason: null,
    contact_email: null,
    cover_url: null,
    logo_url: null,
    owner_id: null,
    ...overrides,
  } as PublicCompany;
}

const faqs = [
  {
    id: 'faq-1',
    company_id: 'company-1',
    question: 'Vocês atendem quais cidades?',
    answer: 'Campo Mourão, Peabiru e região.',
    display_order: 0,
    is_active: true,
    created_at: '2026-12-20T00:00:00.000Z',
    updated_at: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'faq-2',
    company_id: 'company-1',
    question: 'Pergunta oculta?',
    answer: 'Não deve aparecer.',
    display_order: 1,
    is_active: false,
    created_at: '2026-12-20T00:00:00.000Z',
    updated_at: '2026-12-20T00:00:00.000Z',
  },
];

describe('isIndexableCompany', () => {
  it('aceita empresa ativa, aprovada e fora do demo', () => {
    expect(isIndexableCompany(makeCompany())).toBe(true);
  });

  it('rejeita demo, pendente, rejeitada e inativa', () => {
    expect(isIndexableCompany(makeCompany({ plan_type: 'demo' }))).toBe(false);
    expect(isIndexableCompany(makeCompany({ review_status: 'pending' }))).toBe(false);
    expect(isIndexableCompany(makeCompany({ review_status: 'rejected' }))).toBe(false);
    expect(isIndexableCompany(makeCompany({ is_active: false }))).toBe(false);
  });
});

describe('renderCompanyPage', () => {
  it('entrega título, texto, contato, FAQ ativa e JSON-LD no HTML', () => {
    const page = renderCompanyPage(makeCompany(), [], faqs);
    const head = [page.head.title, page.head.description, ...page.head.jsonLd].join('\n');

    expect(page.status).toBe(200);
    expect(page.head.title).toContain('GG Jardinagem');
    expect(page.head.canonicalUrl).toBe('https://www.noxamag.com/gg-jardinagem');
    expect(page.bodyHtml).toContain('Manutenção de jardins');
    expect(page.bodyHtml).toContain('Poda de árvores');
    expect(page.bodyHtml).toContain('5544997478142');
    expect(page.bodyHtml).toContain('Vocês atendem quais cidades?');
    expect(page.bodyHtml).not.toContain('Pergunta oculta?');
    expect(head).toContain('"@type":"LocalBusiness"');
    expect(head).toContain('"@type":"FAQPage"');
    expect(head).not.toContain('aggregateRating');
  });

  it('mostra avaliação do Google somente quando cadastrada', () => {
    const page = renderCompanyPage(makeCompany({ google_rating: 4.8, google_review_count: 37 }), [], []);
    expect(page.bodyHtml).toContain('Avaliação no Google: 4,8 (37 avaliações)');
    expect(page.head.jsonLd.join(' ')).toContain('aggregateRating');
  });

  it('mostra CTA de WhatsApp no topo, antes da descrição', () => {
    const page = renderCompanyPage(makeCompany(), [], []);
    const cta = page.bodyHtml.indexOf('Chamar no WhatsApp');
    expect(cta).toBeGreaterThan(-1);
    expect(cta).toBeLessThan(page.bodyHtml.indexOf('Sobre a empresa'));
    expect(page.bodyHtml).toContain('wa.me/5544997478142?text=');
  });

  it('não gera link wa.me nem telephone para WhatsApp inválido', () => {
    // Caso Campo Toldos: fixo faltando um dígito (12 no total).
    const page = renderCompanyPage(
      makeCompany({ whatsapp_number: '554499956130' }),
      [],
      [],
    );
    expect(page.bodyHtml).not.toContain('wa.me');
    expect(page.head.jsonLd.join(' ')).not.toContain('telephone');
  });

  it('normaliza WhatsApp sem DDI no link e no telephone', () => {
    const page = renderCompanyPage(
      makeCompany({ whatsapp_number: '44997436984' }),
      [],
      [],
    );
    expect(page.bodyHtml).toContain('https://wa.me/5544997436984');
    expect(page.head.jsonLd.join(' ')).toContain('+5544997436984');
  });

  it('escapa HTML vindo do banco', () => {
    const page = renderCompanyPage(
      makeCompany({ title: '<script>alert(1)</script>', description: 'a & b <b>x</b>' }),
      [],
      [],
    );

    expect(page.bodyHtml).not.toContain('<script>alert(1)</script>');
    expect(page.bodyHtml).toContain('&lt;script&gt;');
    expect(page.bodyHtml).toContain('a &amp; b');
    expect(escapeHtml('"\'<>&')).toBe('&quot;&#39;&lt;&gt;&amp;');
  });

  it('não exibe produtos de plano não pago', () => {
    const product = {
      id: 'product-1',
      company_id: 'company-1',
      name: 'Corte de grama',
      description: '',
      price: 80,
      image_url: null,
      is_active: true,
      created_at: '2026-12-20T00:00:00.000Z',
      updated_at: '2026-12-20T00:00:00.000Z',
    };

    expect(renderCompanyPage(makeCompany(), [product], []).bodyHtml).toContain('Corte de grama');
    expect(
      renderCompanyPage(makeCompany({ plan_type: 'free' }), [product], []).bodyHtml,
    ).not.toContain('Corte de grama');
  });
});

describe('renderPlansPage', () => {
  it('publica preço, o que inclui, FAQ e CTA de cadastro indexáveis', () => {
    const page = renderPlansPage();
    expect(page.status).toBe(200);
    expect(page.head.title).toContain('Planos e preço');
    expect(page.head.canonicalUrl).toBe('https://www.noxamag.com/planos');
    expect(page.head.robots).toContain('index, follow');
    expect(page.bodyHtml).toContain('R$ 100/mês');
    expect(page.bodyHtml).toContain('href="/cadastro"');
    expect(page.bodyHtml).toContain('Perguntas frequentes');
    expect(page.head.jsonLd.join('\n')).toContain('FAQPage');
  });
  it('aplica tema/paleta e visibilidade visual sem remover conteúdo do HTML', () => {
    const page = renderCompanyPage(
      makeCompany({
        cover_url: 'https://example.com/capa.jpg',
        logo_url: 'https://example.com/logo.png',
        profile_settings: {
          heroLayout: 'editorial',
          theme: 'light',
          paletteId: 'verde',
          primaryColor: '#2e7d32',
          accentColor: '#dff2e3',
          coverFocus: 'top',
          floatingWhatsapp: true,
          sectionOrder: ['faq', 'description', 'services', 'contact'],
          hiddenSections: ['description'],
        },
      }),
      [],
      faqs,
    );
    expect(page.bodyHtml).toContain('data-profile-theme="light"');
    expect(page.bodyHtml).toContain('--background: 0 0% 100%;');
    expect(page.bodyHtml).toContain('https://example.com/capa.jpg');
    expect(page.bodyHtml).toContain('Logo de GG Jardinagem');
    expect(page.bodyHtml).toContain('object-position: top');
    // Descrição oculta visualmente, mas presente para Google/IA.
    expect(page.bodyHtml).toContain('<section hidden><h2>Sobre a empresa</h2>');
    expect(page.bodyHtml).toContain('Manutenção de jardins');
    expect(page.bodyHtml).toContain('Chamar no WhatsApp');
    // FAQ vem antes da descrição, na ordem escolhida pelo dono.
    expect(page.bodyHtml.indexOf('Perguntas frequentes')).toBeLessThan(
      page.bodyHtml.indexOf('Sobre a empresa'),
    );
  });
});

describe('renderCategoryPage', () => {
  it('lista empresas da categoria e cidade', () => {
    const page = renderCategoryPage('jardinagem', 'campo-mourao', [makeCompany()]);

    expect(page.status).toBe(200);
    expect(page.head.title).toContain('Jardinagem em Campo Mourão');
    expect(page.bodyHtml).toContain('/gg-jardinagem');
  });

  it('categoria sem empresa responde 404 noindex', () => {
    const page = renderCategoryPage('jardinagem', 'cidade-vazia', []);

    expect(page.status).toBe(404);
    expect(page.head.robots).toContain('noindex');
  });

  it('empresa demo não sustenta categoria pública', () => {
    const page = renderCategoryPage('jardinagem', 'campo-mourao', [
      makeCompany({ plan_type: 'demo' }),
    ]);

    expect(page.status).toBe(404);
  });
});

describe('renderHomePage', () => {
  it('mostra contadores reais e links de categoria', () => {
    const page = renderHomePage([makeCompany()]);

    expect(page.bodyHtml).toContain('1 empresa');
    expect(page.bodyHtml).toContain('/categoria/jardinagem/campo-mourao');
    expect(page.bodyHtml).not.toContain('0 empresas');
  });

  it('sem empresas, não mostra contador zerado', () => {
    const page = renderHomePage([]);

    expect(page.status).toBe(200);
    expect(page.bodyHtml).not.toContain('0 empresas');
    expect(page.bodyHtml).not.toContain('0+');
  });
});

describe('injectIntoShell', () => {
  it('substitui head genérico e preenche o #root mantendo os assets', () => {
    const shell = `<!doctype html><html><head><title>Genérico</title><meta name="description" content="genérica" /><link rel="canonical" href="https://www.noxamag.com/" /><script type="module" src="/assets/index.js"></script></head><body><div id="root"></div></body></html>`;
    const page = renderCompanyPage(makeCompany(), [], faqs);
    const html = injectIntoShell(shell, page);

    expect(html).toContain('/assets/index.js');
    expect(html).toContain('data-server-rendered="true"');
    expect(html).toContain('GG Jardinagem | Jardinagem em Campo Mourão | NoxaMag');
    expect(html).not.toContain('<title>Genérico</title>');
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
  });
});
