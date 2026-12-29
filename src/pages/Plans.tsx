import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Footer from '@/components/Footer';
import { FaWhatsapp } from 'react-icons/fa';
import { getUpgradeUrl } from '@/config/demo';
import { SubscribeButtons } from '@/components/dashboard/SubscriptionCard';

/**
 * Página pública de planos (/planos).
 * Preço e recursos fiéis ao produto atual: assinatura única de
 * R$ 100/mês, perfil público indexável, contato por WhatsApp,
 * serviços/produtos e FAQ editável pelo painel da empresa.
 * O mesmo conteúdo é entregue no servidor (api/_lib/publicPage.ts)
 * para buscadores e IAs lerem sem JavaScript.
 */

const INCLUDED = [
  'Perfil público da empresa, com página própria no NoxaMag',
  'Página legível por buscadores e assistentes de IA, incluída no sitemap do site',
  'Botão de WhatsApp no perfil, com mensagem já preenchida para o cliente',
  'Serviços, área atendida, endereço, horário de funcionamento e redes sociais',
  'Produtos e serviços com preço e foto, editáveis pelo painel',
  'Perguntas frequentes (FAQ) editáveis pelo painel, exibidas no perfil',
  'Galeria de fotos da empresa',
  'Painel para a própria empresa atualizar as informações quando quiser',
];

const FAQ = [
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

const Plans = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Planos e preço | NoxaMag</title>
      <meta
        name="description"
        content="Assinatura do NoxaMag por R$ 100/mês: perfil público da sua empresa legível por buscadores e IAs, botão de WhatsApp, produtos e FAQ editável pelo painel."
      />
      <link rel="canonical" href="https://www.noxamag.com/planos" />
      <meta property="og:title" content="Planos e preço | NoxaMag" />
      <meta
        property="og:description"
        content="Sua empresa aparecendo quando o cliente procura no Google e pergunta para a IA, por R$ 100/mês."
      />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://www.noxamag.com/planos" />
    </Helmet>

    <section className="container mx-auto px-4 pt-16 pb-24">
      <Link to="/">
        <Button variant="ghost" size="sm" className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
      </Link>

      <div className="mx-auto max-w-3xl text-center space-y-4">
        <span className="text-sm uppercase tracking-widest text-primary font-semibold">
          Planos
        </span>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
          Sua empresa aparecendo quando o cliente procura
        </h1>
        <p className="text-lg text-muted-foreground">
          Quando alguém busca no Google ou pergunta para uma IA por uma empresa da sua categoria na
          sua cidade, o NoxaMag coloca o perfil do seu negócio nessa conversa, com contato direto
          pelo WhatsApp.
        </p>
      </div>

      <Card className="mx-auto mt-12 max-w-xl border-primary/40">
        <CardContent className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl font-semibold text-foreground">Assinatura NoxaMag</h2>
            <p className="text-foreground">
              <span className="text-5xl font-bold">R$ 100</span>
              <span className="text-muted-foreground">/mês</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Um único plano, para qualquer categoria e tamanho de empresa.
            </p>
          </div>

          <ul className="space-y-3">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-3 text-muted-foreground">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <SubscribeButtons />
          <p className="text-center text-sm text-muted-foreground">
            Ainda não tem conta? O cadastro cria sua conta e o perfil da empresa para
            edição no painel, e a assinatura é feita com Pix ou cartão. A publicação
            passa por aprovação.
          </p>
          <a href={getUpgradeUrl()} target="_blank" rel="noopener noreferrer" className="block">
            <Button size="lg" variant="outline" className="w-full">
              <FaWhatsapp className="mr-2 h-5 w-5 text-green-600" />
              Falar no WhatsApp antes de assinar
            </Button>
          </a>
        </CardContent>
      </Card>

      <section className="mx-auto mt-16 max-w-3xl space-y-6" aria-labelledby="planos-faq">
        <h2 id="planos-faq" className="text-3xl font-bold text-foreground">
          Perguntas frequentes
        </h2>
        {FAQ.map((item) => (
          <article key={item.question} className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">{item.question}</h3>
            <p className="text-muted-foreground leading-relaxed">{item.answer}</p>
          </article>
        ))}
      </section>

      <section className="mx-auto mt-16 max-w-3xl text-center space-y-4">
        <h2 className="text-3xl font-bold text-foreground">
          Pronto para aparecer quando o cliente procurar?
        </h2>
        <p className="text-muted-foreground">
          Cadastre sua empresa, monte o perfil no painel e assine por R$ 100/mês com Pix
          ou cartão. O plano completo libera automaticamente após a confirmação do
          pagamento.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/cadastro">
            <Button size="lg">
              Assinar por R$ 100/mês
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <a href={getUpgradeUrl()} target="_blank" rel="noopener noreferrer">
            <Button size="lg" variant="outline">
              <FaWhatsapp className="mr-2 h-5 w-5 text-green-600" />
              Falar no WhatsApp
            </Button>
          </a>
        </div>
      </section>
    </section>

    <Footer />
  </div>
);

export default Plans;
