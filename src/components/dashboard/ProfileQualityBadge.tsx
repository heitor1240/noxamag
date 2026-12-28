import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Company } from '@/hooks/useCompanies';

type QualityLevel = 'perfeito' | 'bom' | 'médio' | 'meia boca';

interface QualityCriteria {
  description: string;
  fulfilled: boolean;
}

export function calculateProfileQuality(company: Company): {
  level: QualityLevel;
  score: number;
  criteria: QualityCriteria[];
} {
  const criteria: QualityCriteria[] = [
    {
      description: 'Descrição preenchida',
      fulfilled: !!company.description && company.description.length > 50,
    },
    {
      description: 'Endereço cadastrado',
      fulfilled: !!company.address && company.address.length > 0,
    },
    {
      description: 'URL do Google Review',
      fulfilled: !!company.google_review_url && company.google_review_url.length > 0,
    },
    {
      description: 'Website cadastrado',
      fulfilled: !!company.website_url && company.website_url.length > 0,
    },
    {
      description: 'WhatsApp cadastrado',
      fulfilled: !!company.whatsapp_number && company.whatsapp_number.length > 0,
    },
    {
      description: 'Horário de funcionamento',
      fulfilled: !!company.business_hours && Object.keys(company.business_hours).length > 0,
    },
    { description: 'Redes sociais (1+)', fulfilled: hasSocialMedia(company.social_media) },
    {
      description: 'Subcategorias (1+)',
      fulfilled: (company.subcategories?.length || 0) > 0 || !!company.subcategory,
    },
    { description: 'Múltiplas cidades', fulfilled: (company.cities?.length || 0) > 1 },
    { description: 'Palavras-chave (3+)', fulfilled: (company.keywords?.length || 0) >= 3 },
  ];

  const fulfilledCount = criteria.filter((c) => c.fulfilled).length;
  const score = Math.round((fulfilledCount / criteria.length) * 100);

  let level: QualityLevel;
  if (score >= 90) {
    level = 'perfeito';
  } else if (score >= 70) {
    level = 'bom';
  } else if (score >= 50) {
    level = 'médio';
  } else {
    level = 'meia boca';
  }

  return { level, score, criteria };
}

function hasSocialMedia(socialMedia: Company['social_media']): boolean {
  if (!socialMedia) return false;
  const links = [
    socialMedia.instagram,
    socialMedia.facebook,
    socialMedia.linkedin,
    socialMedia.youtube,
    socialMedia.tiktok,
    socialMedia.pinterest,
  ];
  return links.some((link) => !!link && link.length > 0);
}

const qualityColors: Record<QualityLevel, string> = {
  perfeito: 'bg-green-700 text-white hover:bg-green-800',
  bom: 'bg-blue-500 text-white hover:bg-blue-600',
  médio: 'bg-yellow-400 text-yellow-950 hover:bg-yellow-500',
  'meia boca': 'bg-red-500 text-white hover:bg-red-600',
};

interface ProfileQualityBadgeProps {
  company: Company;
}

export function ProfileQualityBadge({ company }: ProfileQualityBadgeProps) {
  const { level, score, criteria } = calculateProfileQuality(company);

  const missingItems = criteria.filter((c) => !c.fulfilled);
  const completedItems = criteria.filter((c) => c.fulfilled);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <Badge className={`${qualityColors[level]} cursor-help`}>
            {score}% - {level}
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <div className="space-y-2">
            <p className="font-semibold">Qualidade do Perfil: {score}%</p>
            {missingItems.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Faltando:</p>
                <ul className="text-xs space-y-0.5">
                  {missingItems.map((item, i) => (
                    <li key={i} className="flex items-center gap-1">
                      <span className="text-red-400">✕</span> {item.description}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {completedItems.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Completo:</p>
                <ul className="text-xs space-y-0.5">
                  {completedItems.map((item, i) => (
                    <li key={i} className="flex items-center gap-1">
                      <span className="text-green-400">✓</span> {item.description}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
