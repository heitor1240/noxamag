# Pixel Pulse Magazine

## API e autenticação

O login, cadastro, OAuth e recuperação de senha continuam no Supabase Auth. As operações privadas de cadastro e edição da empresa passam por `api/companies/me`, que valida o token do Supabase no servidor e aplica as políticas RLS usando o token do próprio usuário. A API não recebe senhas nem usa a chave `service_role`.

Configure `SUPABASE_URL` e `SUPABASE_ANON_KEY` nas variáveis de ambiente do projeto na Vercel. Para desenvolvimento local com as funções, use `npx vercel dev` na raiz do projeto; `npm run dev` inicia somente o Vite.

Empresas nos planos `premium`, `pro` ou `enterprise` podem editar o perfil completo no painel, mesmo enquanto aguardam aprovação; a aprovação e a ativação continuam controlando a publicação do perfil. Ao implantar as mudanças desse acesso, aplique também a migration `supabase/migrations/20261118105000_premium_company_owner_dashboard.sql` no Supabase.

Empresas Premium, Pro e Enterprise podem cadastrar produtos sem limite de quantidade. Cada item pode ter nome, descrição, preço e foto; somente produtos marcados para exibição em perfis publicados aparecem publicamente. Aplique também a migration `supabase/migrations/20261118160500_company_products.sql` antes de liberar o catálogo.
