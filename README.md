# Noxamag

Plataforma web para cadastro e divulgação de empresas, com perfis públicos, painel de gestão e catálogo de produtos.

O projeto está em desenvolvimento. Também trabalho em uma versão mobile em React Native.

## O que a plataforma faz

- Cadastro de empresas com perfil público após aprovação
- Painel para a empresa editar suas informações
- Planos premium, pro e enterprise, com edição completa do perfil enquanto aguarda aprovação
- Cadastro de produtos com nome, descrição, preço e foto
- Catálogo público apenas com os produtos marcados para exibição em perfis publicados
- Login, cadastro, OAuth e recuperação de senha

## Tecnologias

- React e TypeScript, com Vite
- Tailwind CSS
- Supabase (autenticação, banco de dados e políticas RLS)
- Funções serverless na Vercel para as operações privadas da empresa

## Como rodar localmente

1. Instale as dependências com `npm install`.
2. Configure as variáveis de ambiente a partir do `.env.example`, incluindo `SUPABASE_URL` e `SUPABASE_ANON_KEY`.
3. Para rodar só o front-end, use `npm run dev`.
4. Para rodar também as funções da API localmente, use `npx vercel dev` na raiz do projeto.

## Notas de desenvolvimento

- Autenticação, OAuth e recuperação de senha usam o Supabase Auth.
- As operações privadas de cadastro e edição da empresa passam por `api/companies/me`, que valida o token do Supabase no servidor e aplica as políticas RLS com o token do próprio usuário. A API não recebe senhas nem usa a chave `service_role`.
- A aprovação e a ativação controlam a publicação do perfil da empresa.
- Empresas nos planos premium, pro e enterprise podem cadastrar produtos sem limite de quantidade.
- Migrations relacionadas: `supabase/migrations/20261118105000_premium_company_owner_dashboard.sql` e `supabase/migrations/20261118160500_company_products.sql`.

## Autor

Heitor Ferreira — [GitHub](https://github.com/heitor1240) · [LinkedIn](https://www.linkedin.com/in/heitorpessoaferreira)
