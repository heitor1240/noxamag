# Cobrança recorrente via Asaas — guia de ativação

Assinatura única do NoxaMag por **R$ 100/mês**, com Pix ou cartão de
crédito, sem que nenhum dado de cartão passe pelo NoxaMag: o pagador
informa os dados na página hospedada do Asaas e o plano completo é
liberado automaticamente quando o Asaas confirma o pagamento pelo
webhook.

---

## Como funciona

```mermaid
sequenceDiagram
    participant Empresa
    participant NoxaMag as NoxaMag (painel + API)
    participant Asaas
    participant Banco as Supabase

    Empresa->>NoxaMag: Clica em "Assinar no Pix/cartão"
    NoxaMag->>Banco: Cria assinatura local (pending)
    NoxaMag->>Asaas: Cria Link de Pagamento recorrente (R$ 100, uso único)
    NoxaMag-->>Empresa: Redireciona para a página do Asaas
    Empresa->>Asaas: Paga com Pix ou cartão (dados só no Asaas)
    Asaas->>NoxaMag: Webhook PAYMENT_CONFIRMED / PAYMENT_RECEIVED
    NoxaMag->>Banco: Valida token e valor, ativa assinatura e premium
    Note over Asaas,NoxaMag: Todo mês o Asaas gera a nova cobrança<br/>e avisa pelo mesmo webhook
```

Regras aplicadas pelo servidor:

| Situação | O que acontece |
| --- | --- |
| Pagamento confirmado (`PAYMENT_CONFIRMED`/`PAYMENT_RECEIVED`) | Empresa vira premium e o período de 1 mês é registrado. |
| Mesmo evento reenviado pelo Asaas | Ignorado (idempotência pelo id do evento). |
| Cobrança vencida (`PAYMENT_OVERDUE`) | Premium mantido por 5 dias de tolerância; depois volta para demo. |
| Estorno ou chargeback (`PAYMENT_REFUNDED` etc.) | Premium revogado na hora, sem apagar dados. |
| Cancelamento no painel ou no Asaas | Próximas cobranças param; premium continua até o fim do período pago. |
| Valor diferente de R$ 100 | Não libera nada. |

O front-end nunca altera o plano: mexer no navegador (F12) não libera
o premium. Só o webhook autenticado do Asaas faz isso.

> **Pix no link:** o Link de Pagamento do Asaas não aceita
> `billingType: PIX` (só `BOLETO`, `CREDIT_CARD` ou `UNDEFINED`).
> O botão "Assinar no Pix" cria o link como `UNDEFINED`: na página
> hospedada o pagador escolhe Pix (ou boleto/cartão) e paga cada
> cobrança mensal gerada pela assinatura. Não é Pix Automático
> (débito recorrente autorizado), que depende de elegibilidade da
> conta; quando ele estiver disponível, dá para evoluir. O botão de
> cartão usa `CREDIT_CARD`, com débito automático mensal.

---

## Passo a passo para ligar (Heitor)

> Faça primeiro tudo em **sandbox** (ambiente de testes do Asaas,
> sem dinheiro real). Só depois repita com a conta de produção.

### 1. Criar a conta Asaas

1. Acesse o Asaas e crie a conta (pode ser no seu CPF ou no CNPJ,
   se tiver). É nessa conta que o dinheiro das assinaturas cai.
2. Para testes, crie também a conta **sandbox** do Asaas (ambiente
   separado, com dados fictícios): <https://docs.asaas.com/docs/sandbox>

### 2. Gerar a chave de API

1. Na interface web do Asaas, vá em **Integrações → Chaves de API**.
2. Gere uma chave nova. Ela aparece **uma única vez**: copie e guarde
   direto no passo 4 (nunca mande a chave por chat, e-mail ou print).
3. Chave de sandbox e chave de produção são diferentes; cada uma só
   funciona no seu ambiente.

### 3. Criar o webhook

1. No Asaas, vá em **Integrações → Webhooks → Criar Webhook**.
2. Preencha:
   - **URL:** `https://www.noxamag.com/api/billing/webhook`
   - **Versão da API:** 3
   - **Tipo de envio:** sequencial (`SEQUENTIALLY`)
   - **Token de autenticação:** gere um token aleatório de 32 a 255
     caracteres, sem espaços (o próprio Asaas pode gerar). Esse token
     é diferente da chave de API.
   - **Eventos:** todos os de cobranças (`PAYMENT_*`) e todos os de
     assinaturas (`SUBSCRIPTION_*`).
3. Guarde o token para o passo 4, sem compartilhar.

### 4. Configurar as variáveis na Vercel

No projeto da Vercel, em **Settings → Environment Variables**, adicione
(somente servidor; nenhuma delas pode ter prefixo `VITE_`):

| Variável | Valor |
| --- | --- |
| `ASAAS_ENV` | `sandbox` nos testes; `production` ao ligar de verdade |
| `ASAAS_API_KEY` | Chave de API do ambiente correspondente (passo 2) |
| `ASAAS_WEBHOOK_TOKEN` | Token do webhook (passo 3) |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave `service_role` do projeto Supabase (Settings → API). É a chave que permite ao webhook atualizar o plano da empresa; trate como senha. |
| `CRON_SECRET` | Um texto aleatório longo, criado por você, para proteger o cron diário de reconciliação. |

### 5. Aplicar a migration no Supabase

Antes do deploy, execute no SQL Editor do Supabase o arquivo
`supabase/migrations/20261229180000_company_subscriptions_asaas.sql`.
Ele cria as tabelas `company_subscriptions` e `payment_events` com
RLS (dono/admin lê; escrita só pelo servidor) e permite que o webhook
alterne o plano da empresa. Não altera dados de clientes atuais.

### 6. Publicar e testar em sandbox

Ordem: **migration → variáveis na Vercel → merge/deploy**.

1. Com `ASAAS_ENV=sandbox` e a chave de sandbox, entre no painel de
   uma empresa demo de teste e clique em assinar no Pix e no cartão.
2. Pague na página do Asaas com os dados de teste do sandbox.
3. Confira: a empresa vira premium sozinha, o painel mostra a
   assinatura ativa e a próxima cobrança, e cancelar mantém o premium
   até o fim do período.
4. Só então troque `ASAAS_ENV` para `production`, a chave e o webhook
   para os de produção, e faça um redeploy.

Sem as variáveis configuradas, os botões respondem "pagamentos ainda
não configurados" e o restante do site funciona normalmente.

---

## Operação do dia a dia

- **Estornar um pagamento:** no painel do Asaas, abra a cobrança e
  use a opção de estorno. O webhook revoga o premium automaticamente.
- **Cancelar a assinatura de um cliente:** no painel do Asaas, abra a
  assinatura e remova/cancele; ou o próprio cliente cancela no painel
  do NoxaMag. Cobranças já pagas permanecem registradas.
- **Cliente inadimplente:** o Asaas avisa o vencimento; o NoxaMag
  mantém o premium por 5 dias e depois volta a empresa para demo,
  sem apagar perfil, produtos ou fotos. Ao regularizar, o premium
  volta automaticamente.
- **Nota fiscal de serviço:** não é emitida automaticamente nesta
  etapa. Quando quiser, ative a emissão no próprio Asaas (configuração
  fiscal da conta) para as cobranças da assinatura.
- **Clientes atuais (premium manual):** quem já está premium sem
  assinatura no Asaas não é cobrado nem alterado por este fluxo. Para
  migrar um deles, peça para assinar pelo painel; a cobrança passa a
  ser automática a partir daí.

## Referências oficiais do Asaas

- Autenticação e URLs por ambiente: <https://docs.asaas.com/docs/authentication-2>
- Chaves de API: <https://docs.asaas.com/docs/chaves-de-api>
- Sandbox: <https://docs.asaas.com/docs/sandbox>
- Link de Pagamento recorrente: <https://docs.asaas.com/docs/criando-um-link-de-pagamentos>
- Assinaturas: <https://docs.asaas.com/docs/criando-uma-assinatura>
- Remover assinatura: <https://docs.asaas.com/reference/remover-assinatura>
- Webhooks (criação e token): <https://docs.asaas.com/docs/criar-novo-webhook-pela-api>
- Eventos de cobranças: <https://docs.asaas.com/docs/webhook-para-cobrancas>
- Eventos de assinaturas: <https://docs.asaas.com/docs/eventos-para-assinaturas>
