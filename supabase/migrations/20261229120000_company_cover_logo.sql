-- Capa e logo separadas no perfil da empresa (Fase 1 do configurador
-- de layout, 29/12/2026).
--
-- Até aqui a capa e a logo eram a mesma imagem (image_url), então a
-- capa grande cortava/esticava a logo. cover_url é a foto de capa e
-- logo_url é a logo exibida em selo; quando estão vazias, o perfil
-- continua usando image_url (compatibilidade com empresas atuais).
--
-- IMPORTANTE: rodar esta migration no Supabase ANTES de publicar o
-- código que salva esses campos, senão o painel recebe erro ao salvar
-- a personalização.

alter table public.companies
  add column if not exists cover_url text,
  add column if not exists logo_url text;

comment on column public.companies.cover_url is
  'Foto de capa do perfil público, editável pelo dono no painel. Vazia = usa image_url.';
comment on column public.companies.logo_url is
  'Logo exibida em selo no perfil público, editável pelo dono no painel. Vazia = usa image_url.';
