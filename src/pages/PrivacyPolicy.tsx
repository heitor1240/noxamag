import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Footer from '@/components/Footer';

/**
 * Política de Privacidade pública (/privacidade).
 * Descreve somente o que o site realmente faz hoje: dados de empresas
 * cadastradas, conta de acesso, métricas internas de cliques e
 * armazenamento local do navegador. Anúncios de terceiros só carregam
 * com configuração válida e consentimento de marketing.
 */
const PrivacyPolicy = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Política de Privacidade | NoxaMag</title>
      <meta
        name="description"
        content="Como o NoxaMag trata dados de empresas cadastradas, contas de acesso, métricas de uso e cookies."
      />
      <link rel="canonical" href="https://www.noxamag.com/privacidade" />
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
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Política de Privacidade
          </h1>
          <p>
            O NoxaMag é uma plataforma de divulgação de empresas mantida pelo Grupo GV360 (CNPJ
            47.926.144/0001-37), em Campo Mourão/PR. Esta página explica, de forma direta, quais
            dados tratamos e para quê, em conformidade com a Lei Geral de Proteção de Dados
            (LGPD).
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">Dados das empresas cadastradas</h2>
          <p>
            Empresas que se cadastram informam nome, segmento, descrição, cidade e área atendida,
            endereço, WhatsApp, site, redes sociais, produtos, perguntas frequentes e imagens.
            Esses dados são exibidos publicamente no perfil da empresa para que clientes e
            buscadores encontrem o negócio — é a finalidade do serviço. A empresa pode editar ou
            pedir a remoção do perfil a qualquer momento pelo painel ou pelo contato abaixo.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">Conta de acesso</h2>
          <p>
            Para gerenciar um perfil, o responsável cria uma conta com e-mail e senha (ou login
            social, quando disponível). A autenticação e o banco de dados são operados pela
            Supabase, nosso fornecedor de infraestrutura. Não vendemos dados pessoais.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">Métricas de uso</h2>
          <p>
            Registramos eventos internos agregados de interação com os perfis — visualização,
            clique no WhatsApp, no site, em avaliações e em rotas — junto do tipo de dispositivo
            (celular ou computador), para mostrar às empresas o desempenho do próprio perfil. Não
            usamos essas métricas para identificar visitantes individualmente. Se você escolher
            &ldquo;somente essenciais&rdquo; no banner de cookies, esses registros deixam de ser
            feitos no seu navegador.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">
            Cookies e armazenamento local
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-foreground">Essenciais:</strong> sessão de login, tema
              claro/escuro e sua escolha no banner de cookies, guardados no armazenamento local
              do navegador.
            </li>
            <li>
              <strong className="text-foreground">Localização:</strong> se você autorizar no
              navegador, guardamos a cidade detectada localmente para ordenar empresas próximas.
              Você pode revogar a permissão nas configurações do navegador.
            </li>
            <li>
              <strong className="text-foreground">Publicidade:</strong> anúncios de terceiros
              (como Google AdSense) só são carregados se houver configuração válida no site{' '}
              <em>e</em> você tiver aceitado cookies de marketing no banner. Sem esse aceite,
              nenhum script de publicidade é executado.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">Seus direitos</h2>
          <p>
            Você pode solicitar acesso, correção ou exclusão dos seus dados, bem como informações
            sobre o tratamento, pelo e-mail{' '}
            <a className="text-primary hover:underline" href="mailto:agencia.gv360@gmail.com">
              agencia.gv360@gmail.com
            </a>{' '}
            ou pela página de <Link className="text-primary hover:underline" to="/contato">contato</Link>.
            Empresas cadastradas também podem corrigir os dados do perfil diretamente no painel.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-foreground">Atualizações</h2>
          <p>
            Esta política pode ser atualizada quando o serviço mudar. A versão vigente é sempre a
            publicada nesta página. Veja também os{' '}
            <Link className="text-primary hover:underline" to="/termos">
              Termos de Serviço
            </Link>
            .
          </p>
        </section>
      </article>
    </section>

    <Footer />
  </div>
);

export default PrivacyPolicy;
