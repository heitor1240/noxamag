import { useEffect, useState } from "react";

const STORAGE_KEY = "terms_of_service_consent";

export default function TermsOfServicePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Sempre abre
    setOpen(true);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        
        {/* TÍTULO */}
        <h2 className="mb-4 text-2xl font-bold text-gray-800">
          Termos de Serviço
        </h2>

        {/* CONTEÚDO */}
        <div className="space-y-4 text-sm leading-relaxed text-gray-700">
          
          <h3 className="text-lg font-semibold">1. Termos</h3>
          <p>
            Ao acessar o site{" "}
            <a
              href="https://agenciagv360.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              NoxaMag
            </a>
            , você concorda em cumprir estes termos de serviço, todas as leis e
            regulamentos aplicáveis, sendo responsável pelo cumprimento das leis
            locais. Caso não concorde com algum termo, está proibido de utilizar
            este site.
          </p>

          <h3 className="text-lg font-semibold">2. Uso de Licença</h3>
          <p>
            É concedida permissão para baixar temporariamente uma cópia dos
            materiais do site NoxaMag apenas para visualização pessoal e não
            comercial. Esta é a concessão de uma licença, não uma transferência
            de título.
          </p>

          <ol className="list-decimal space-y-2 pl-5">
            <li>Modificar ou copiar os materiais;</li>
            <li>
              Utilizar os materiais para fins comerciais ou exibição pública;
            </li>
            <li>
              Tentar descompilar ou realizar engenharia reversa de qualquer
              software do site;
            </li>
            <li>
              Remover direitos autorais ou outras notações de propriedade;
            </li>
            <li>
              Transferir os materiais para terceiros ou espelhá-los em outro
              servidor.
            </li>
          </ol>

          <p>
            Esta licença será automaticamente rescindida se você violar alguma
            dessas restrições.
          </p>

          <h3 className="text-lg font-semibold">3. Isenção de Responsabilidade</h3>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Os materiais são fornecidos “como estão”, sem garantias expressas
              ou implícitas.
            </li>
            <li>
              O NoxaMag não garante precisão, confiabilidade ou resultados do uso
              dos materiais.
            </li>
          </ol>

          <h3 className="text-lg font-semibold">4. Limitações</h3>
          <p>
            Em nenhum caso o NoxaMag será responsável por danos decorrentes do
            uso ou da incapacidade de uso dos materiais, incluindo perda de
            dados, lucros ou interrupções de negócios.
          </p>

          <h3 className="text-lg font-semibold">5. Precisão dos Materiais</h3>
          <p>
            Os materiais podem conter erros técnicos, tipográficos ou
            fotográficos. O NoxaMag não garante que o conteúdo seja preciso,
            completo ou atual.
          </p>

          <h3 className="text-lg font-semibold">6. Links</h3>
          <p>
            O NoxaMag não é responsável pelo conteúdo de sites externos
            vinculados. O uso de links externos é de responsabilidade do
            usuário.
          </p>

          <h3 className="text-lg font-semibold">Modificações</h3>
          <p>
            O NoxaMag pode revisar estes termos de serviço a qualquer momento,
            sem aviso prévio. O uso continuado do site implica aceitação das
            alterações.
          </p>

          <h3 className="text-lg font-semibold">Lei Aplicável</h3>
          <p>
            Estes termos são regidos pelas leis aplicáveis ao NoxaMag, e você se
            submete à jurisdição exclusiva dos tribunais competentes.
          </p>
        </div>

        {/* BOTÕES */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={handleReject}
            className="rounded-xl border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Recusar
          </button>

          <button
            onClick={handleAccept}
            className="rounded-xl bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-900"
          >
            Aceitar
          </button>
        </div>
      </div>
    </div>
  );
}
