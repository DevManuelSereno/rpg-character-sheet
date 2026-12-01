# Plano da fase 7 — Persistência (banco, dashboard e autosave)

> Aprovado em 2026-12-01. Uma etapa por vez, com o ok do Manuel entre elas. O repositório é público: nada de
> chave, id do projeto, e-mail ou dado pessoal no git. Dados de teste são inventados.

**Objetivo:** a ficha passa a morar no Supabase: tabela `characters` com RLS, dashboard e salvamento automático.
**Fora desta fase:** imagens (fase 9), tempo real entre abas, as abas que faltam (fase 8), exportação em PDF.
**depende de:** fase 6.

## O que o código de hoje impõe

`state/sheet-session.ts` é síncrono e feito para o `localStorage` (debounce, estados, conflito entre abas,
editor aberto, 474 linhas de teste). Com o banco, a gravação é assíncrona e o conflito não se detecta mais
comparando texto. Por isso a sessão passa a falar com uma porta `SheetStore`; o `localStorage` vira um adaptador
e os testes atuais continuam valendo.

## Decisões (2026-12-01)

1. **Revisão como inteiro**, incrementado pelo banco (trigger) a cada gravação. A gravação só vale se a revisão
   ainda for a que a aba conhece (`update ... where id = $1 and revision = $conhecida`). Não se compara `updated_at`:
   perde precisão no JSON e pode empatar.
2. **Colunas de resumo** para a lista (nome, nível total, classes, espécie), escritas pelo app no mesmo `UPDATE`
   do `sheet_data`. O dashboard lista sem baixar cada ficha, e as colunas não divergem porque só esse caminho as escreve.
3. **Importação manual** da ficha do `localStorage` (botão no dashboard, só enquanto houver dado local).
4. Um envio por vez: mudança durante um envio sai depois, com a revisão nova.
5. A ficha é lida e gravada pelo cliente do navegador (RLS protege); o servidor só barra a rota e abre o dashboard.
6. Rotas: `/` vira o dashboard, `/characters/new` a criação e `/characters/[id]` a ficha.
7. Fora do plano, de propósito: tempo real (a ficha se atualiza ao voltar o foco para a aba); salvar ao fechar a
   aba não é garantido pela rede, então fica o aviso de sair com algo pendente que já existe.

## Etapas

| Etapa | Conteúdo | depende de | → verificar |
|---|---|---|---|
| 7.1 | Tabela `characters`, RLS, permissões explícitas (a API não libera tabela sozinha), trigger de revisão e migration | — | teste de RLS em SQL: outro usuário não lê, não altera nem apaga; `anon` não vê nada |
| 7.2 | Refatorar a sessão para a porta `SheetStore`, com o `localStorage` como adaptador, sem Supabase | — | os 518 testes atuais seguem verdes |
| 7.3 | Serviço de personagens (listar, criar, abrir, salvar por revisão, duplicar, excluir) e adaptador do Supabase | 7.1, 7.2 | testes: resposta antiga não vence, conflito, erro e "tentar de novo", um envio por vez |
| 7.4 | Rota `/characters/[id]`: abre pelo id, salva de verdade, relê ao voltar o foco | 7.3 | editar, recarregar e continuar lá; aba anônima não acessa |
| 7.5 | Dashboard em `/` e criação: busca, filtro, ordem, criar só com o nome, duplicar, excluir com confirmação, estados vazio, carregando e erro | 7.4 | roteiro do wireframe 3.6 (`docs/wireframes/3.6-inicio.html`) |
| 7.6 | **Adiada** (2026-12-01, decisão do Manuel): importar a ficha do navegador. Ver "Pendências futuras". | 7.5 | — |
| 7.7 | Revisão por `reviewer` Opus (RLS e concorrência), teste na Vercel, build, memória | 7.6 | critérios da fase 7 do `plano-etapas.md` |

7.1 e 7.2 são independentes; segue-se a ordem, começando pela 7.1 por ser a parte de segurança.

## Pendências futuras

- **Importar a ficha do navegador (era a 7.6):** um botão no dashboard, visível só enquanto existir a chave
  `sheet-maker:prototype` no `localStorage`; valida com `loadSheet`, cria o personagem pelo serviço e deixa a cópia local
  como está. Adiada porque o Manuel não vê valor agora; a ficha antiga continua só naquele navegador.
- A outra metade da 7.6 ("copiar o conteúdo antes de Restaurar o exemplo") **deixou de existir**: toda ficha vem do banco
  e a sessão não tem mais ficha de exemplo nem "restaurar" (removidos na 7.7): uma ficha que não abre fica só indisponível.
- "Duplicar" da barra da ficha segue "em breve"; hoje se duplica pelo dashboard.

## Cuidados

- Tipos do banco em `src/lib/supabase/database.types.ts`, gerados (não editar à mão); regenerar depois de cada
  migration: `pnpm --silent dlx supabase@3.2.0 gen types --remote --schema public > src/lib/supabase/database.types.ts`
  (o `--silent` evita que o cabeçalho do pnpm entre no arquivo).

- Migration por arquivo (`pnpm supabase db push --remote`); nada de mudar o banco só pelo painel.
- Na criação do projeto, "Grant API access to new tables automatically" foi desligado: a migration concede
  `select, insert, update, delete` só a `authenticated`, nunca a `anon`.
- RLS em toda tabela, com `user_id = (select auth.uid())` no `using` e no `with check`.
- `user_id` com padrão `auth.uid()` e chave estrangeira para `auth.users` com `on delete cascade`.
- Antes de qualquer commit: conferir o que entra e procurar segredo.
