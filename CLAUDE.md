# sheet-maker — D&D Character Creator

Aplicação web pessoal (hobby) para criar e gerenciar fichas de D&D 5e, com regras de 2014 e 2024
combináveis na mesma ficha. Um único usuário (o Manuel), em desktop e laptop. Não é portfólio.

Ordem de leitura: este arquivo → `docs/memoria-do-projeto.md` (estado e decisões) → `docs/plano-etapas.md`
(fases) → os docs abaixo, sob demanda. Análise do Roll20: `local/analise-roll20.md` (fora do git).

## Documentos de planejamento (raiz)

| Arquivo | Papel | Status |
|---|---|---|
| `dnd-sheet-maker.md` | Funcional do MVP: seções da ficha, cálculos, autosave | Vale, **exceto** a parte de SQLite/hospedagem |
| `dnd-sheet-supabase-doc.md` | Arquitetura: Supabase + Vercel, Auth, RLS, Storage | **Vale** (substitui o SQLite do doc acima) |
| `dnd-sheet-ui-doc.md` | UI/UX com a ficha 2024 do Roll20 como referência de organização | Vale |
| `dnd-sheet-doc-2.md` | Expansão: 5eTools, RAG, Ollama, servidor doméstico | Seções 2–3 (Content Engine / 5eTools) = **pós-MVP** (P1). Resto **arquivado** |

## Design

`DESIGN.md` (raiz) é a fonte do visual: paleta, tipografia, formas, movimento, componentes e o que não fazer.
Toda tela nova segue ele. Mudar o design é mudar o `DESIGN.md` primeiro, com ok do Manuel.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · shadcn/ui · Lucide · Zod ·
Supabase (Postgres + Auth + Storage, via `@supabase/supabase-js` e `@supabase/ssr`) · Vercel.
Versões fixadas (2026-12-01): Node 24 · pnpm 10.30.0 · TypeScript 6.0.3 · Zod 4.6.7 · Vitest 5.1.0 ·
Next.js e `eslint-config-next` 16.4.6 · React 19.3.1 · Tailwind 4.3.5 · Lucide 1.74.0 · ESLint 9.39.5 (os plugins do
Next ainda não aceitam o 10). O Supabase entra com versão exata na fase 6. TypeScript 7 só quando o
typescript-eslint (usado pelo `eslint-config-next`) der suporte.

Comandos: `pnpm dev` · `pnpm build` · `pnpm test` · `pnpm typecheck` · `pnpm lint`.

## Regras do projeto

- Cálculos de D&D em TypeScript puro, fora dos componentes React.
- Valores derivados não são fonte de verdade no banco. Sobrescrita manual é registrada explicitamente
  (valor calculado ≠ valor manual), para um recálculo nunca apagar uma personalização.
- Ficha em `sheet_data` (JSONB) com `schema_version`; colunas próprias só para busca/ordenação.
- Acesso ao Supabase centralizado em serviços; a UI não conhece detalhes do Supabase.
- RLS em toda tabela exposta e no Storage (`auth.uid() = user_id`); bucket de imagens privado.
- Sem cadastro público: a conta é criada à mão no painel do Supabase.
- Chaves secretas nunca no cliente nem no git; `.env.local` fora do git.
- Mudança de banco por migration SQL, não só pelo painel.
- Roll20 é referência de UX, não de código, arte, ícones, textos ou composição literal.
- Conteúdo de D&D embutido: só SRD 5.1/5.2.1 (CC-BY-4.0) ou o que o Manuel digitar.

## Repositório público

O repositório está no GitHub e é público: tudo que entra no git, inclusive o histórico, é lido por qualquer pessoa.

- Nunca no git: chave, token, senha ou `.env*`; URL e ID do projeto Supabase; e-mail ou ID de conta; caminho da
  máquina; dado pessoal. Configuração entra por variável de ambiente; um exemplo traz só os nomes.
- A segurança não pode depender de o código ser secreto: RLS em toda tabela e no Storage, cadastro desabilitado,
  chave `service_role` só no servidor.
- Dados de teste são inventados ou do personagem, sem nome de pessoa ou de campanha.
- Texto de livro pago não entra, nem em teste ou exemplo. Texto do SRD entra com a atribuição CC-BY-4.0.
- Antes de sugerir um commit, conferir o que entra e procurar segredo.

## Não introduzir sem pedido explícito

ORM (Prisma etc.) · biblioteca de estado global · dados/rolagem 3D · sistema de efeitos universais ·
SQLite · 5eTools, RAG, IA · Storybook/Playwright antes da hora · suporte a outros sistemas de RPG.

## Fora do MVP (prioridade baixa)

Rolagem de dados · efeitos ativáveis · experiência mobile (só no fim) · exportação PDF (depois do essencial).

## Onde fica o quê

- `docs/`: memória, plano de etapas, planos das próximas fases e wireframes. **Vai para o git**, para o trabalho
  seguir em outra máquina; como o repositório é público, vale nela a seção "Repositório público".
- `local/`: material antigo ou sensível (análise do Roll20, direção visual, amostras, planos das fases 4 e 5).
  Fora do git (no `.gitignore`); só existe na máquina em que foi criado.
- Git iniciado em 2026-12-01. Commit só a pedido do Manuel.
- Código do domínio em `src/modules/characters/`, com os testes ao lado do arquivo.
