import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Star, ExternalLink } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { trackEvent, generateCompanyId } from '@/hooks/useAnalytics';
import { whatsappUrl } from '@/lib/whatsapp';

interface CompanyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  rating: number;
  whatsappNumber: string;
  websiteUrl?: string;
}

const CompanyDialog = ({
  open,
  onOpenChange,
  title,
  subtitle,
  description,
  imageUrl,
  rating,
  whatsappNumber,
  websiteUrl,
}: CompanyDialogProps) => {
  const companyWhatsappUrl = whatsappUrl(whatsappNumber);
  const hasWebsite = websiteUrl && websiteUrl.trim() !== '';
  const companyId = generateCompanyId(title);

  const handleWhatsAppClick = () => {
    if (!companyWhatsappUrl) return;
    trackEvent(companyId, 'whatsapp_click');
    window.open(companyWhatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleWebsiteClick = () => {
    trackEvent(companyId, 'website_click');
    window.open(websiteUrl!.startsWith('http') ? websiteUrl! : `https://${websiteUrl!}`, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Imagem */}
          <div className="relative w-full h-[400px] rounded-lg overflow-hidden">
            <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>

          <p className="text-lg text-muted-foreground">{subtitle}</p>

          {/* Estrelas */}
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-5 w-5 ${
                    star <= rating ? 'fill-yellow-500 text-yellow-500' : 'fill-muted text-muted'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">({rating.toFixed(1)}/5.0)</span>
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Sobre a Empresa</h3>
            <p className="text-foreground/90 leading-relaxed">{description}</p>
          </div>

          {/* Botões de Ação */}
          <div
            className={
              hasWebsite ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : 'grid grid-cols-1 gap-4'
            }
          >
            {/* WhatsApp - SEM NENHUMA BORDA BRANCA */}
            {companyWhatsappUrl && (
            <Button
              onClick={handleWhatsAppClick}
              className={`
                w-full 
                bg-[#25D366] 
                hover:bg-[#1DA851] 
                active:bg-[#189445] 
                text-white 
                font-medium 
                border-0 
                outline-none 
                ring-0 
                focus-visible:ring-0 
                focus-visible:ring-offset-0
                shadow-lg 
                hover:shadow-xl 
                transition-all 
                duration-200
              `}
              size="lg"
            >
              <FaWhatsapp className="mr-2 h-6 w-6" />
              Falar no WhatsApp
            </Button>
            )}

            {/* Botão Site - só aparece se existir */}
            {hasWebsite && (
              <Button
                onClick={handleWebsiteClick}
                variant="outline"
                className="w-full border-primary/30 hover:bg-primary/5 font-medium"
                size="lg"
              >
                <ExternalLink className="mr-2 h-5 w-5" />
                Visitar Site
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CompanyDialog;
