import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Footer from '@/components/Footer';

/** Termos de Serviço públicos (/termos), no mesmo padrão de /privacidade. */
const TermsOfService = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Termos de Serviço | NoxaMag</title>
      <meta
        name="description"
        content="Condições de uso do NoxaMag para visitantes e empresas cadastradas."
      />
      <link rel="canonical" href="https://www.noxamag.com/termos" />
    </Helmet>

    <section className="container mx-auto px-4 pt-16 pb-24">
      <Link to="/">
        <Button variant="ghost" size="sm" className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
      </Link>

      <article className="mx-auto max-w-3xl space-y-8 text-muted-foreground leading-relaxed">
        <header className="space-y-3">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Termos de Serviço</h1>
          <p>
            Ao acessar o NoxaMag, você concorda com estes termos e com as leis aplicáveis. O
            NoxaMag é uma plataforma de divulgação mantida pelo Grupo GV360 (CNPJ
            47.926.144/0001-37), em Campo Mourão/PR.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">Uso da plataforma</h2>
          <p>
            Visitantes podem consultar perfis de empresas e entrar em contato diretamente com
            elas pelos canais exibidos (WhatsApp, site e redes sociais). A negociação, a prestação
            do serviço e o pagamento acontecem entre visitante e empresa, sem intermediação do
            NoxaMag.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">Empresas cadastradas</h2>
          <p>
            A empresa é responsável pela veracidade das informações do próprio perfil (nome,
            serviços, preços, área atendida e canais de contato) e deve mantê-las atualizadas pelo
            painel. Perfis passam por análise antes da publicação e podem ser suspensos em caso
            de conteúdo ilegal, ofensivo ou enganoso. Planos pagos e condições comerciais são
            combinados diretamente com a equipe do NoxaMag.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">Limitações</h2>
          <p>
            Os materiais da plataforma são fornecidos &ldquo;como estão&rdquo;, sem garantias
            expressas ou implícitas de precisão ou de resultados. O NoxaMag não se responsabiliza
            pelo conteúdo de sites externos vinculados nem por danos decorrentes do uso da
            plataforma, nos limites da lei.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">Privacidade e contato</h2>
          <p>
            O tratamento de dados é descrito na{' '}
            <Link className="text-primary hover:underline" to="/privacidade">
              Política de Privacidade
            </Link>
            . Dúvidas sobre estes termos: {' '}
            <a className="text-primary hover:underline" href="mailto:agencia.gv360@gmail.com">
              agencia.gv360@gmail.com
            </a>
            .
          </p>
        </section>
      </article>
    </section>

    <Footer />
  </div>
);

export default TermsOfService;
