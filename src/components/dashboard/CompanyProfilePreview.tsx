import type { ReactNode } from 'react';
import { MapPin, Star } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import { BusinessHoursModal } from '@/components/BusinessHoursModal';
import { SocialMediaIcons } from '@/components/SocialMediaIcons';
import { CompanyProductsDisplay } from '@/components/CompanyProductsDisplay';
import { useMyCompanyFaqs } from '@/hooks/useCompanyFaqs';
import { normalizeCompanyGalleryItems } from '@/lib/companyGallery';
import {
  PROFILE_COVER_FOCUS_POSITION,
  getCompanyProfileStyle,
  type CompanyProfileSettings,
  type ProfileSectionId,
} from '@/lib/companyProfileSettings';
import { whatsappUrl } from '@/lib/whatsapp';
import type { Tables } from '@/integrations/supabase/types';

interface CompanyProfilePreviewProps {
  company: Tables<'companies'>;
  settings: CompanyProfileSettings;
  /** URLs ainda não salvas (upload em andamento no painel). */
  coverUrl: string | null;
  logoUrl: string | null;
  mode: 'desktop' | 'mobile';
}

function socialMediaRecord(value: Tables<'companies'>['social_media']): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string' && Boolean(entry[1]),
    ),
  );
}

/**
 * Prévia real do perfil público dentro do painel: usa a foto, a logo,
 * a descrição, os serviços, a galeria, os produtos e as perguntas
 * frequentes de verdade da empresa, com o layout/tema/paleta que o
 * dono está escolhendo. Antes a prévia era só blocos coloridos com o
 * nome das seções — o dono escolhia o visual no escuro.
 */
export function CompanyProfilePreview({
  company,
  settings,
  coverUrl,
  logoUrl,
  mode,
}: CompanyProfilePreviewProps) {
  const { data: faqs = [] } = useMyCompanyFaqs(company.id);
  const activeFaqs = faqs.filter((faq) => faq.is_active);
  const cover = coverUrl || company.image_url;
  const logo = logoUrl || null;
  const objectPosition = PROFILE_COVER_FOCUS_POSITION[settings.coverFocus];
  const services = [
    ...new Set(
      [company.subcategory, ...(company.subcategories || [])].filter(
        (service): service is string => Boolean(service?.trim()),
      ),
    ),
  ];
  const gallery = normalizeCompanyGalleryItems(company.gallery_items).filter(
    (item) => item.type === 'image',
  );
  const socialMedia = socialMediaRecord(company.social_media);
  const whatsapp = whatsappUrl(
    company.whatsapp_number,
    'Olá! Vi o perfil de vocês no NoxaMag e gostaria de mais informações.',
  );
  const businessHours =
    company.business_hours &&
    typeof company.business_hours === 'object' &&
    !Array.isArray(company.business_hours)
      ? (company.business_hours as Record<string, { open: string; close: string } | null>)
      : null;

  const badges = (
    <div className="flex flex-wrap gap-1.5">
      <Badge className="bg-primary/90 text-primary-foreground">{company.segment}</Badge>
      {services.slice(0, 3).map((service) => (
        <Badge key={service} variant="outline" className="border-white/30 bg-black/30 text-white">
          {service}
        </Badge>
      ))}
    </div>
  );

  const logoBadge = logo ? (
    <img
      src={logo}
      alt={`Logo de ${company.title}`}
      className="h-14 w-14 rounded-full border-2 border-white bg-white object-contain p-1 shadow-lg"
    />
  ) : null;

  const hero =
    settings.heroLayout === 'editorial' ? (
      <section className="grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-card">
        <div className="relative min-h-44">
          {cover && (
            <img
              src={cover}
              alt={company.title}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition }}
            />
          )}
          {logoBadge && <div className="absolute bottom-3 left-3">{logoBadge}</div>}
        </div>
        <div className="flex flex-col justify-center p-4">
          <div className="mb-3">{badges}</div>
          <h4 className="text-xl font-bold text-foreground">{company.title}</h4>
          <p className="mt-1 text-sm text-muted-foreground">{company.subtitle}</p>
          <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-primary" /> {company.city}
          </p>
        </div>
      </section>
    ) : settings.heroLayout === 'compact' ? (
      <section className="grid grid-cols-[110px_1fr] overflow-hidden rounded-xl border border-border bg-card">
        <div className="relative min-h-32">
          {cover && (
            <img
              src={cover}
              alt={company.title}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition }}
            />
          )}
          {logoBadge && <div className="absolute bottom-2 left-2 scale-75">{logoBadge}</div>}
        </div>
        <div className="flex flex-col justify-center p-4">
          <div className="mb-2">{badges}</div>
          <h4 className="text-lg font-bold text-foreground">{company.title}</h4>
          <p className="text-xs text-muted-foreground">{company.subtitle}</p>
        </div>
      </section>
    ) : (
      <section className="relative flex min-h-52 flex-col justify-end overflow-hidden rounded-xl">
        {cover && (
          <img
            src={cover}
            alt={company.title}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        {logoBadge && <div className="absolute right-4 top-4">{logoBadge}</div>}
        <div className="relative p-4">
          <div className="mb-2">{badges}</div>
          <h4 className="text-2xl font-bold text-white">{company.title}</h4>
          <p className="text-sm text-white/90">{company.subtitle}</p>
        </div>
      </section>
    );

  const sections: Partial<Record<ProfileSectionId, ReactNode>> = {
    social:
      Object.keys(socialMedia).length > 0 ? (
        <section>
          <h5 className="mb-2 text-base font-semibold text-foreground">Redes sociais</h5>
          <SocialMediaIcons socialMedia={socialMedia} />
        </section>
      ) : null,
    businessHours:
      businessHours && Object.keys(businessHours).length > 0 ? (
        <section>
          <h5 className="mb-2 text-base font-semibold text-foreground">
            Horário de funcionamento
          </h5>
          <BusinessHoursModal businessHours={businessHours} />
        </section>
      ) : null,
    description: company.description?.trim() ? (
      <section>
        <h5 className="mb-2 text-base font-semibold text-foreground">Sobre a empresa</h5>
        <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {company.description}
        </p>
      </section>
    ) : null,
    services:
      services.length > 0 ? (
        <section>
          <h5 className="mb-2 text-base font-semibold text-foreground">Serviços</h5>
          <ul className="flex flex-wrap gap-2">
            {services.map((service) => (
              <li key={service}>
                <Badge variant="secondary" className="px-3 py-1 text-sm">
                  {service}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      ) : null,
    gallery:
      gallery.length > 0 ? (
        <section>
          <h5 className="mb-2 text-base font-semibold text-foreground">Galeria de fotos</h5>
          <div className="grid grid-cols-3 gap-2">
            {gallery.slice(0, 6).map((item, index) => (
              <img
                key={item.id}
                src={item.url}
                alt={`${company.title}, foto ${index + 1}`}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-lg object-cover"
              />
            ))}
          </div>
        </section>
      ) : null,
    products: <CompanyProductsDisplay companyId={company.id} />,
    faq:
      activeFaqs.length > 0 ? (
        <section>
          <h5 className="mb-2 text-base font-semibold text-foreground">
            Perguntas frequentes sobre {company.title}
          </h5>
          <div className="space-y-3 rounded-xl border border-border p-4">
            {activeFaqs.map((faq) => (
              <div key={faq.id}>
                <p className="text-sm font-medium text-foreground">{faq.question}</p>
                <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null,
    location: company.address ? (
      <section>
        <h5 className="mb-2 text-base font-semibold text-foreground">Localização</h5>
        <p className="text-sm text-muted-foreground">{company.address}</p>
      </section>
    ) : null,
    contact: (
      <section aria-label="Contato da empresa">
        {whatsapp && (
          <span className="flex w-full items-center justify-center rounded-md bg-green-700 px-4 py-2.5 text-sm font-semibold text-white">
            <FaWhatsapp className="mr-2 h-5 w-5" />
            Entrar em contato via WhatsApp
          </span>
        )}
      </section>
    ),
  };

  const visibleSections = settings.sectionOrder
    .filter((section) => !settings.hiddenSections.includes(section))
    .map((section) => sections[section])
    .filter((section): section is ReactNode => Boolean(section));

  return (
    <div
      className={`relative mx-auto max-h-[720px] overflow-y-auto rounded-lg border border-border bg-background text-foreground shadow-sm transition-all ${
        mode === 'mobile' ? 'max-w-[360px]' : 'w-full'
      }`}
      style={getCompanyProfileStyle(settings)}
      aria-label="Prévia do perfil público"
    >
      <div className="space-y-5 p-4">
        {hero}
        {whatsapp && (
          <span className="flex w-full items-center justify-center rounded-md bg-green-700 px-4 py-3 text-base font-semibold text-white sm:w-auto sm:min-w-64">
            <FaWhatsapp className="mr-2 h-6 w-6" />
            Chamar no WhatsApp
          </span>
        )}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="h-4 w-4" /> {company.city}
          </span>
          <span className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium text-foreground">{Number(company.rating).toFixed(1)}</span>
            / 5.0
          </span>
          <Badge variant="outline">{company.segment}</Badge>
        </div>
        {visibleSections}
      </div>
      {settings.floatingWhatsapp && whatsapp && mode === 'mobile' && (
        <span
          aria-hidden="true"
          className="sticky bottom-4 float-right mr-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-700 text-white shadow-xl"
        >
          <FaWhatsapp className="h-7 w-7" />
        </span>
      )}
    </div>
  );
}
