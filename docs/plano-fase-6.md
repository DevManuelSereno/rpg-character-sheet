# Plano da fase 6 — Infraestrutura (Supabase, login, Vercel)

> Aprovado em 2026-12-01. Uma etapa por vez, com o ok do Manuel entre elas. O repositório é público: URL do
> projeto Supabase, chaves e e-mails nunca entram no git.

**Objetivo:** login individual (só o Manuel entra) e a aplicação publicada na Vercel, conectada ao Supabase.
**Fora desta fase:** gravar personagem no banco (fase 7); o protótipo segue no `localStorage` até lá.
**depende de:** fase 5.

## Decisões (2026-12-01)

- Supabase **só na nuvem**, sem rodar local (sem Docker): para um usuário só, um projeto na nuvem basta, e as
  migrations o mantêm reproduzível.
- A migration do 6.6 **não cria `characters`**: serve para validar o fluxo (CLI, link, `db push`). A tabela vem na fase 7.
- Login por **e-mail e senha**, sem cadastro público, sem recuperação de senha, sem link mágico nem login social.
- Variáveis de ambiente no **`.env`** (não `.env.local`), fora do git. O `.env.example` guarda só os nomes, sem
  valores, e entra no git: o `.gitignore` tem `.env*`, então precisa da exceção `!.env.example`.

## Etapas

| Etapa | Conteúdo | Quem | depende de | → verificar |
|---|---|---|---|---|
| 6.1 | Conceitos; criar conta e projeto no Supabase; desligar o cadastro público; criar o usuário do Manuel | Manuel, guiado | — | usuário em Authentication → Users; "Allow new users to sign up" desligado |
| 6.2 | `@supabase/supabase-js` e `@supabase/ssr` em versão exata; `.env` e `.env.example` (+ exceção no `.gitignore`) | agente; Manuel cola URL e chave no `.env` | 6.1 | typecheck e build passam; `git status` sem segredo |
| 6.3 | Clientes (navegador e servidor) e `proxy.ts` que renova a sessão | agente | 6.2 | testes e typecheck; sessão renovada em teste manual |
| 6.4 | Tela `/login` no estilo do `DESIGN.md` e botão de sair | agente | 6.3 | Manuel entra e sai pelo navegador |
| 6.5 | Proteção no servidor: sem sessão, a ficha redireciona para o login | agente | 6.4 | aba anônima cai no `/login`; logado vê a ficha |
| 6.6 | Supabase CLI (`pnpm dlx`), ligar ao projeto, `supabase/migrations/` com a primeira migration | agente e Manuel (login da CLI) | 6.2 | `db push` funciona; migration no git |
| 6.7 | Deploy na Vercel: repositório, variáveis, URL de redirecionamento no Supabase | Manuel, com roteiro | 6.5 | login na URL da Vercel; rota interna sem sessão vai ao login |

## Como rodar a CLI (feito no 6.6, 2026-12-01)

- `pnpm supabase <comando>` chama a CLI **3.2.0**, fixada no `package.json` (a 3.5.0 tinha menos de duas semanas).
- Na CLI 3.x, `db push` mira o banco **local** (Docker) por padrão: para o projeto do Supabase, `pnpm supabase db push --remote`.
- `login` e `link` são feitos pelo Manuel no terminal dele; `link` grava o id do projeto em `supabase/.temp/` (ignorada).
- Não rodar `config push`: o `config.toml` descreve só o ambiente local.

## Herdado do protótipo (entra aqui ou na 7)

Antes de "Restaurar o exemplo", oferecer copiar o conteúdo salvo; com armazenamento bloqueado, dizer que o que
aparece é o exemplo.

## Cuidados

- Versões exatas (regra do projeto); escolher versão com pelo menos duas semanas.
- Chave `service_role` nunca no cliente nem no git; no 6.2 só entra a chave publicável.
- Antes de qualquer commit: conferir o que entra e procurar segredo.
