import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const STORAGE_KEY = "terms_of_service_consent";

export default function TermsOfServicePopup() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    // Só abre se o usuário ainda não aceitou/rejeitou
    const consent = localStorage.getItem(STORAGE_KEY);
    if (!consent) {
      // Delay para não mostrar junto com o privacy popup
      const timer = setTimeout(() => setOpen(true), 500);
      return () => clearTimeout(timer);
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
      <div className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl bg-background p-6 shadow-2xl max-h-[80vh] overflow-hidden flex flex-col border border-border/50">
        
        {/* TÍTULO */}
        <h2 className="mb-3 text-xl font-bold text-foreground">
          Termos de Serviço
        </h2>

        {/* RESUMO */}
        <div className="text-sm leading-relaxed text-muted-foreground">
          <p>
            Ao acessar nosso site, você concorda em cumprir estes termos de serviço, 
            todas as leis e regulamentos aplicáveis. É concedida permissão para uso 
            pessoal e não comercial dos materiais.
          </p>
          
          {/* CONTEÚDO EXPANDIDO */}
          {expanded && (
            <div className="mt-4 space-y-3 overflow-y-auto max-h-[40vh] pr-2">
              <h3 className="font-semibold text-foreground">1. Uso de Licença</h3>
              <p>
                É concedida permissão para baixar temporariamente uma cópia dos
                materiais do site NoxaMag apenas para visualização pessoal e não
                comercial.
              </p>

              <ul className="list-disc space-y-1 pl-5">
                <li>Não modificar ou copiar os materiais</li>
                <li>Não utilizar para fins comerciais ou exibição pública</li>
                <li>Não tentar descompilar ou realizar engenharia reversa</li>
                <li>Não remover direitos autorais ou outras notações</li>
              </ul>

              <h3 className="font-semibold text-foreground pt-2">2. Isenção de Responsabilidade</h3>
              <p>
                Os materiais são fornecidos "como estão", sem garantias expressas
                ou implícitas. O NoxaMag não garante precisão, confiabilidade ou 
                resultados do uso dos materiais.
              </p>

              <h3 className="font-semibold text-foreground pt-2">3. Limitações</h3>
              <p>
                Em nenhum caso o NoxaMag será responsável por danos decorrentes do
                uso ou da incapacidade de uso dos materiais, incluindo perda de
                dados, lucros ou interrupções de negócios.
              </p>

              <h3 className="font-semibold text-foreground pt-2">4. Links Externos</h3>
              <p>
                O NoxaMag não é responsável pelo conteúdo de sites externos
                vinculados. O uso de links externos é de responsabilidade do usuário.
              </p>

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
