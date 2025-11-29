import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Star, MessageCircle, ExternalLink } from "lucide-react";

interface CompanyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  rating: number;
  whatsappNumber: string;
  websiteUrl: string; // ← NOVA PROP AQUI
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
  const whatsappUrl = `https://wa.me/${whatsappNumber}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{title}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Imagem Grande */}
          <div className="relative w-full h-[400px] rounded-lg overflow-hidden">
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>

          {/* Subtítulo */}
          <p className="text-lg text-muted-foreground">{subtitle}</p>

          {/* Avaliação */}
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-5 w-5 ${
                    star <= rating
                      ? "fill-yellow-500 text-yellow-500"
                      : "fill-muted text-muted"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              ({rating.toFixed(1)}/5.0)
            </span>
          </div>

          {/* Descrição Completa */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Sobre a Empresa</h3>
            <p className="text-foreground/90 leading-relaxed">{description}</p>
          </div>

          {/* Botões de Ação */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            {/* Botão WhatsApp */}
            <Button
              onClick={() => window.open(whatsappUrl, "_blank")}
              className="w-full bg-[#25D366] hover:bg-[#20BA5A] text-white font-medium"
              size="lg"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Falar no WhatsApp
            </Button>

            {/* Botão Visitar Site */}
            <Button
              onClick={() => window.open(websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`, "_blank")}
              variant="outline"
              className="w-full border-primary/30 hover:bg-primary/5 font-medium"
              size="lg"
            >
              <ExternalLink className="mr-2 h-5 w-5" />
              Visitar Site
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CompanyDialog;