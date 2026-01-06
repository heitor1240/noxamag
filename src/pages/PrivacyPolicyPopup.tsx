import { useEffect, useState } from "react";

const STORAGE_KEY = "privacy_policy_consent";

export default function PrivacyPolicyPopup() {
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
          Política de Privacidade
        </h2>

        {/* CONTEÚDO */}
        <div className="space-y-4 text-sm leading-relaxed text-gray-700">
          <p>
            A sua privacidade é importante para nós. É política do{" "}
            <strong>NoxaMag</strong> respeitar a sua privacidade em relação a
            qualquer informação sua que possamos coletar no site{" "}
            <a
              href="https://agenciagv360.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              NoxaMag
            </a>
            , e outros sites que possuímos e operamos.
          </p>

          <p>
            Solicitamos informações pessoais apenas quando realmente precisamos
            delas para lhe fornecer um serviço. Fazemo-lo por meios justos e
            legais, com o seu conhecimento e consentimento. Também informamos por
            que estamos coletando e como será usado.
          </p>

          <p>
            Apenas retemos as informações coletadas pelo tempo necessário para
            fornecer o serviço solicitado. Quando armazenamos dados, protegemos
            dentro de meios comercialmente aceitáveis para evitar perdas, roubos
            ou acessos não autorizados.
          </p>

          <p>
            Não compartilhamos informações de identificação pessoal publicamente
            ou com terceiros, exceto quando exigido por lei.
          </p>

          <p>
            Nosso site pode conter links para sites externos que não são operados
            por nós. Não temos controle sobre o conteúdo e práticas desses sites.
            Consulte suas{" "}
            <a
              href="https://politicaprivacidade.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              políticas de privacidade
            </a>
            .
          </p>

          <p>
            Você é livre para recusar a solicitação de informações pessoais,
            entendendo que talvez não possamos fornecer alguns serviços.
          </p>

          <p>
            O uso continuado do site será considerado como aceitação de nossas
            práticas de privacidade.
          </p>

          {/* ADS */}
          <ul className="list-disc space-y-2 pl-5">
            <li>
              O Google AdSense utiliza o cookie DoubleClick para veicular anúncios
              mais relevantes.
            </li>
            <li>
              Para mais informações, consulte as FAQs oficiais do Google
              AdSense.
            </li>
            <li>
              Cookies de publicidade comportamental rastreiam interesses de forma
              anônima.
            </li>
            <li>
              Cookies de afiliados identificam acessos vindos de parceiros.
            </li>
          </ul>

          {/* COMPROMISSO */}
          <h3 className="pt-4 text-lg font-semibold text-gray-800">
            Compromisso do Usuário
          </h3>

          <p>
            O usuário se compromete a fazer uso adequado dos conteúdos e
            informações do site, incluindo:
          </p>

          <ul className="list-disc space-y-2 pl-5">
            <li>
              Não se envolver em atividades ilegais ou contrárias à boa-fé e à
              ordem pública;
            </li>
            <li>
              Não difundir conteúdo racista, xenofóbico, ilegal ou ofensivo;
            </li>
            <li>
              Não causar danos aos sistemas do NoxaMag ou de terceiros.
            </li>
          </ul>

          {/* MAIS INFO */}
          <h3 className="pt-4 text-lg font-semibold text-gray-800">
            Mais informações
          </h3>

          <p>
            Se houver algo que você não tem certeza se precisa ou não, geralmente
            é mais seguro deixar os cookies ativados.
          </p>

          <p className="text-xs text-gray-400">
            Esta política é efetiva a partir de 6 January 2026 17:48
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
