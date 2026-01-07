import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const STORAGE_KEY = "privacy_policy_consent";

export default function PrivacyPolicyPopup() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    // Só abre se o usuário ainda não aceitou/rejeitou
    const consent = localStorage.getItem(STORAGE_KEY);
    if (!consent) {
      setOpen(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(STORAGE_KEY, "accepted");
    setOpen(false);
  };

  const handleReject = () => {
    localStorage.setItem(STORAGE_KEY, "rejected");
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl bg-background p-6 shadow-2xl max-h-[80vh] overflow-hidden flex flex-col">
        
        {/* TÍTULO */}
        <h2 className="mb-3 text-xl font-bold text-foreground">
          Política de Privacidade
        </h2>

        {/* RESUMO */}
        <div className="text-sm leading-relaxed text-muted-foreground">
          <p>
            A sua privacidade é importante para nós. Coletamos apenas informações 
            necessárias para fornecer nossos serviços e protegemos seus dados 
            conforme as melhores práticas de segurança.
          </p>
          
          {/* CONTEÚDO EXPANDIDO */}
          {expanded && (
            <div className="mt-4 space-y-3 overflow-y-auto max-h-[40vh] pr-2">
              <p>
                Solicitamos informações pessoais apenas quando realmente precisamos
                delas para lhe fornecer um serviço. Fazemo-lo por meios justos e
                legais, com o seu conhecimento e consentimento.
              </p>

              <p>
                Apenas retemos as informações coletadas pelo tempo necessário para
                fornecer o serviço solicitado. Quando armazenamos dados, protegemos
                dentro de meios comercialmente aceitáveis.
              </p>

              <p>
                Não compartilhamos informações de identificação pessoal publicamente
                ou com terceiros, exceto quando exigido por lei.
              </p>

              <ul className="list-disc space-y-1 pl-5">
                <li>Utilizamos cookies para melhorar sua experiência</li>
                <li>O Google AdSense pode veicular anúncios personalizados</li>
                <li>Você pode recusar cookies a qualquer momento</li>
              </ul>

              <h3 className="pt-2 font-semibold text-foreground">
                Compromisso do Usuário
              </h3>
              <ul className="list-disc space-y-1 pl-5">
                <li>Não se envolver em atividades ilegais</li>
                <li>Não difundir conteúdo ofensivo</li>
                <li>Não causar danos aos sistemas</li>
              </ul>

              <p className="text-xs text-muted-foreground/60 pt-2">
                Esta política é efetiva a partir de Janeiro de 2026
              </p>
            </div>
          )}
        </div>

        {/* VER MAIS / VER MENOS */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-sm text-primary hover:underline mt-3 self-start"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Ver menos
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              Ver mais
            </>
          )}
        </button>

        {/* BOTÕES */}
        <div className="mt-4 flex gap-3 justify-end border-t border-border pt-4">
          <button
            onClick={handleReject}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            Recusar
          </button>

          <button
            onClick={handleAccept}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Aceitar
          </button>
        </div>
      </div>
    </div>
  );
}
