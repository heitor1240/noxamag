# Noxamag — Plataforma de Empresas e Catálogo de Produtos

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white)
![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)

Plataforma web para cadastro e divulgação de empresas, com perfis públicos, painel de gestão, planos de assinatura e catálogo de produtos.

O projeto está em desenvolvimento. Também trabalho em uma versão mobile em React Native.

---

## Visão Geral

O Noxamag centraliza a presença digital de empresas em um único lugar: a empresa se cadastra, monta seu perfil, passa por aprovação e, depois de publicada, pode divulgar seus produtos em um catálogo público.

A plataforma foi pensada para separar bem as responsabilidades:

- **Visitante** navega pelos perfis publicados e pelos produtos em exibição.
- **Empresa** gerencia seu perfil e seus produtos em um painel próprio.
- **Aprovação e ativação** controlam quando um perfil passa a aparecer publicamente.

---

## Principais Funcionalidades

### Empresas e perfis

- Cadastro de empresa com perfil público após aprovação
- Painel para a empresa editar suas informações
- Publicação controlada por aprovação e ativação do perfil

### Planos e cobrança

- Assinatura única de **R$ 100/mês** com Pix ou cartão de crédito via Asaas
- Pagamento em página hospedada do Asaas: nenhum dado de cartão passa pelo NoxaMag
- Premium liberado automaticamente pelo webhook de pagamento confirmado; vencimento tem 5 dias de tolerância, estorno revoga e cancelamento vale até o fim do período pago
- Guia de ativação passo a passo em [`docs/cobranca-asaas.md`](docs/cobranca-asaas.md)
- Planos **premium**, **pro** e **enterprise**
- Edição completa do perfil no painel, mesmo enquanto a empresa aguarda aprovação
- Cadastro de produtos sem limite de quantidade nos planos premium, pro e enterprise

### Produtos

- Cadastro de produtos com nome, descrição, preço e foto
- Catálogo público apenas com os produtos marcados para exibição em perfis publicados

### Perguntas frequentes e busca por IA

- A empresa cadastra, edita, ordena e oculta as próprias perguntas frequentes no painel
- As perguntas aparecem no perfil público e nos dados estruturados (`FAQPage`)
- Home, páginas de categoria/cidade e perfis são renderizados no servidor, com título, descrição, canonical e dados estruturados (`LocalBusiness`) lidos do banco
- Somente empresas ativas, aprovadas e fora do plano demo são indexáveis; categoria sem empresa responde como não encontrada
- `robots.txt`, `sitemap.xml` e `llms.txt` orientam buscadores e assistentes de IA com busca

### Relatório, cidades e avaliações

- O cliente premium vê no próprio painel (`/painel`) o relatório do mês — visualizações, cliques no WhatsApp, card, site, como chegar e compartilhamentos — e baixa o CSV. A leitura é liberada por RLS somente para o dono da empresa (admin continua vendo todas no dashboard).
- Cidade principal e cidades de atendimento usam autocomplete com a lista oficial de municípios do IBGE: escolher da lista grava a grafia oficial e evita divergência (ex.: “Campo Mourao” × “Campo Mourão”).
- A avaliação do Google exibida no perfil é a real: nota e quantidade são copiadas do perfil da empresa no Google e salvas no banco pelo painel premium ou pelo admin. Sem cadastro, nenhuma nota aparece; com cadastro, o perfil e o SSR mostram nota/quantidade e o `aggregateRating` entra nos dados estruturados.

### Conta e segurança

- Login, cadastro, OAuth e recuperação de senha com Supabase Auth
- Operações privadas da empresa validadas no servidor
- Políticas RLS aplicadas com o token do próprio usuário
- API sem recebimento de senhas; a chave `service_role` é usada somente no servidor, nas rotas de cobrança, e nunca vai para o front-end

---

## Arquitetura e Tecnologias

```mermaid
flowchart LR
    USUARIO["Usuário / Empresa"] --> FRONT["Front-end<br/>React + TypeScript + Vite"]
    ROBO["Buscador / IA com busca"] --> PUBLICA["Páginas públicas no servidor<br/>api/public-page"]
    FRONT --> AUTH["Supabase Auth<br/>login, OAuth e recuperação de senha"]
    FRONT --> API["API serverless<br/>api/companies/me"]
    API --> RLS["Validação de token<br/>+ políticas RLS"]
    RLS --> BANCO["Supabase<br/>banco de dados"]
    FRONT --> BANCO
    PUBLICA --> BANCO
```

| Camada               | Tecnologias                            | Responsabilidade                                                                                                          |
| -------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Front-end**        | React, TypeScript, Vite, Tailwind CSS  | Interface da plataforma, perfis públicos, painel da empresa e catálogo de produtos.                                       |
| **Autenticação**     | Supabase Auth                          | Login, cadastro, OAuth e recuperação de senha.                                                                            |
| **API**              | Funções serverless na Vercel           | Operações privadas de cadastro e edição da empresa, com validação de token no servidor.                                   |
| **Páginas públicas** | Função serverless + rewrites na Vercel | HTML inicial da home, categorias e perfis com conteúdo real do banco, para pessoas, buscadores e IAs lerem o mesmo texto. |
| **Banco de dados**   | Supabase + políticas RLS               | Persistência dos dados e controle de acesso por usuário.                                                                  |
| **Deploy**           | Vercel                                 | Publicação do front-end e das funções da API.                                                                             |

---

## Fluxo Principal

1. A empresa cria sua conta e cadastra suas informações.
2. No painel, ela completa o perfil e cadastra produtos.
3. O perfil passa por aprovação e ativação.
4. Depois de publicado, o perfil aparece publicamente com os produtos marcados para exibição.
5. Empresas nos planos premium, pro e enterprise mantêm edição completa do perfil e produtos sem limite de quantidade.

---

## Estrutura do Projeto

```text
noxamag/
├── api/          # Funções serverless (operações privadas da empresa)
├── public/       # Arquivos públicos
├── scripts/      # Scripts auxiliares
├── src/          # Código do front-end
├── supabase/     # Migrations e configurações do Supabase
├── index.html    # Entrada da aplicação
├── package.json  # Dependências e scripts
├── vercel.json   # Configuração de deploy na Vercel
└── vite.config.ts
```

---

## Como Rodar Localmente

### 1. Instalar as dependências

```bash
npm install
```

### 2. Configurar as variáveis de ambiente

Crie o arquivo de ambiente a partir do `.env.example` e configure, entre outras, as variáveis:

| Variável                    | Uso                                                           |
| --------------------------- | ------------------------------------------------------------- |
| `SUPABASE_URL`              | URL do projeto no Supabase                                    |
| `SUPABASE_ANON_KEY`         | Chave pública (anon) do Supabase                              |
| `ASAAS_ENV`                 | `sandbox` para testes ou `production`                         |
| `ASAAS_API_KEY`             | Chave de API do Asaas (somente servidor)                      |
| `ASAAS_WEBHOOK_TOKEN`       | Token de autenticação do webhook do Asaas                     |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave `service_role` do Supabase (somente servidor, cobrança) |
| `CRON_SECRET`               | Segredo do cron diário de reconciliação de assinaturas        |

### 3. Iniciar o front-end

```bash
npm run dev
```

Esse comando inicia somente o Vite.

### 4. Rodar também as funções da API

```bash
npx vercel dev
```

Execute na raiz do projeto para testar localmente as funções serverless junto com o front-end.

---

## Notas de Desenvolvimento

- Autenticação, OAuth e recuperação de senha continuam no Supabase Auth.
- As operações privadas de cadastro e edição da empresa passam por `api/companies/me`, que valida o token do Supabase no servidor e aplica as políticas RLS usando o token do próprio usuário.
- A API não recebe senhas. A chave `service_role` é usada somente no servidor, nas rotas de cobrança (`api/billing`), para o webhook atualizar assinatura e plano; ela nunca vai para o front-end, para o Git ou para logs.
- A aprovação e a ativação continuam controlando a publicação do perfil.
- As páginas públicas são renderizadas por `api/public-page`, que lê empresas ativas e aprovadas (fora do plano demo) com a chave pública e injeta o conteúdo no shell da SPA. As variáveis `SUPABASE_URL` e `SUPABASE_ANON_KEY` precisam estar configuradas na Vercel.
- As perguntas frequentes vivem na tabela `company_faqs`, são editadas no painel da empresa via `api/companies/me/faqs` e apenas lidas pelo perfil público. A migração precisa ser aplicada no Supabase antes do deploy desta funcionalidade.
- Migrations relacionadas:
  - `supabase/migrations/20261118105000_premium_company_owner_dashboard.sql`
  - `supabase/migrations/20261118160500_company_products.sql`
  - `supabase/migrations/20261228120000_company_faqs.sql`
  - `supabase/migrations/20261229180000_company_subscriptions_asaas.sql` (cobrança Asaas; aplicar antes do deploy e das variáveis `ASAAS_*`)
  - `supabase/migrations/20261231120000_client_report_google_reviews.sql` (relatório do cliente via RLS + colunas da avaliação real do Google; aplicar antes do deploy)

---

## Status do Projeto

Em desenvolvimento, com a plataforma web em evolução e uma versão mobile em React Native sendo trabalhada em paralelo.

---

## Autor

Heitor Ferreira — [GitHub](https://github.com/heitor1240) · [LinkedIn](https://www.linkedin.com/in/heitorpessoaferreira)
