# Memória do projeto — sheet-maker

> Atualizar ao fim de cada sessão. Seções estáveis (decisões, armadilhas) separadas das voláteis (estado, próximos passos).
> Caminhos que começam por `local/` são material antigo, fora do git: só existem na máquina em que foram criados.

## Em outra máquina

- Node 24 e pnpm 10.30.0; `pnpm install`, depois `pnpm dev`. `pnpm test`, `pnpm typecheck` e `pnpm lint` conferem.
- Os servidores "wireframes" e "direcoes-visuais" do `.claude/launch.json` usam Python; o segundo só serve onde há
  `local/direcoes/`.
- Ainda não há variável de ambiente nem `.env`.
- A ficha do protótipo mora no `localStorage` de cada navegador: não passa de uma máquina para a outra.

## Objetivo

Ficha digital de D&D 5e (2014 + 2024) para uso pessoal, substituindo o PDF editável. Hobby.

## Decisões tomadas (estável)

- 2026-11-30 — Arquitetura: Supabase (Postgres, Auth, Storage) + Vercel. Substitui o SQLite do `dnd-sheet-maker.md`.
- 2026-11-30 — `dnd-sheet-doc-2.md` (5eTools, RAG, servidor doméstico) arquivado; fora do escopo atual.
- 2026-11-30 — Dispositivos: desktop e laptop. Mobile só no fim, prioridade baixa.
- 2026-11-30 — Rolagem de dados fora do MVP (baixa prioridade; nada de dados 3D). Efeitos ativáveis: depois, se necessário.
- 2026-11-30 — Ordem: estética primeiro (análise do Roll20 2024 → direção visual → wireframes → protótipo com dados
  estáticos), infraestrutura depois.
- 2026-11-30 — Multiclasse no MVP, cadastrada à mão. A validação vem com as fontes externas (5eTools ou API, 2014 e 2024).
- 2026-11-30 — Ataques cadastrados à mão, com os cálculos. A integração com o inventário fica para depois.
- 2026-11-30 — Interface em pt-BR.
- 2026-11-30 — Distâncias: metros como padrão, com suporte a pés e a quadrados. Motivo: muito conteúdo só existe
  em inglês, com distâncias em pés. Aceitar pés na entrada e mostrar na unidade escolhida.
- 2026-11-30 — Cabeçalho rola com a página, como no Roll20 (sem cabeçalho fixo).
- 2026-11-30 — Integração com 5eTools / API de D&D (2014 e 2024): o Manuel quer, mas **fica para depois do MVP**
  (fase P1 em `docs/plano-etapas.md`). Base: seções 2–3 do `dnd-sheet-doc-2.md` (Content Engine). O resto
  desse doc (RAG, Ollama, servidor doméstico) continua arquivado.
- 2026-11-30 — **Uso principal: criar e guardar personagens**, não necessariamente jogar com a ficha na mesa.
  "Usar durante a sessão" não pode restringir nem impedir nada (vale por cima do que os docs dizem sobre sessão).
- 2026-11-30 — Direção visual 2.1: escuro, imersivo (pegada do Roll20), densidade média, serifa nos títulos.
  Detalhes em `local/direcao-visual.md`.
- 2026-11-30 — Direção visual 2.2: base C · Salão de Pedra + fontes Grenze Gotisch / IBM Plex Sans Condensed (da A).
  As 3 opções estão arquivadas em `local/direcoes/arquivo/`.
- 2026-11-30 — Direção visual 2.3: escala tipográfica aprovada (`local/direcao-visual.md`). Quadrados = "qd".
  2.4 (paleta e tokens, `local/direcoes/tokens.css`) e 2.5 (componentes, `componentes.html`) aprovados.
- 2026-11-30 — 2.6: `DESIGN.md` na raiz; `CLAUDE.md` aponta para ele. **Fase 2 fechada.**

### Fase 3 — wireframes (fechada em 2026-12-01, em `docs/wireframes/`, servidor "wireframes", porta 8766)

- **Estrutura (3.1):** distribuição do cabeçalho do Roll20, com atributos largos: proficiência, iniciativa e
  inspiração no card de identidade; CA e deslocamento num painel ao lado dos atributos, alinhado à coluna
  direita. Largura acompanha a tela, sem teto. Salvamento preso ao canto inferior direito.
- **Combate (3.2):** recurso mora na coluna direita e a habilidade só aponta para ele (um contador só); ataque de
  magia é cadastrado à mão como tipo "Magia", sem vínculo com a aba Magias; maestria de armas no fim, visível
  mesmo vazia.
- **Magias (3.3):** uma linha de conjuração por classe; espaços compartilhados digitados à mão e pacto à parte;
  limite de preparadas opcional, que avisa e não impede; ★ para "sempre preparada"; truques sem marcador.
- **Inventário (3.4):** CA calculada pela armadura e escudo equipados (equipar outro tira o anterior); peso em kg,
  aceitando lb, 1 lb = 0,5 kg (arredondamento, não conferido nos livros em pt-BR); carga verde, amarela (de 80%
  até a capacidade) e vermelha, registrada no `DESIGN.md`.
- **Características, Anotações, Sobre (3.5):** habilidade com custo de ação e ação do Combate são um registro só;
  categorias iniciais Geral, Missões, Aliados, Inimigos e Organizações; Sobre em leitura, edição por bloco.
- **Início e ajustes (3.6):** criação por formulário curto (só o nome obrigatório); excluir com confirmação no
  card, definitivo, sem lixeira; unidades e preferências por ficha; sem tela de recuperação de senha. O painel
  de PV ganhou engrenagem (máximo e dados de vida).
- **Ordem:** a fase 3 terminou inteira antes da 4.

### Repositório (2026-12-01)

- **Público**, em `github.com/DevManuelSereno/rpg-character-sheet`. Nada no git que seja problema se vazar: a
  regra está no `CLAUDE.md`, seção "Repositório público". Primeiro commit feito pelo Manuel e enviado.

## Armadilhas (estável)

- Controle de formulário com `id` ou `name` igual a um método sombreia o método (um botão `id="remove"` faz
  `form.remove()` falhar). Nos testes de tela, abrir um editor com outro já aberto e sem alteração.

## Estado atual (volátil)

- **Fases 0–5 feitas** (a 5 aprovada por enquanto). Próxima: fase 6, só a pedido do Manuel. O que ela e as
  seguintes herdam está no `docs/plano-etapas.md`.
- Decisões de domínio da fase 4: recurso que volta em parte (1 uso no descanso curto, todos no longo) fica à mão
  no MVP; dano com 0 PV não mexe nas salvaguardas contra a morte; armadura equipada com quantidade 0 continua
  valendo.
- 2026-12-01 — Plano da fase 4 aprovado: projeto TypeScript mínimo (Next.js só na fase 5); git sem commit pelo
  agente; revisão do modelo por um `reviewer` Opus depois do 4.2 (em vez de três desenhos) e outra no 4.7;
  conjuração marcada em cada classe, na identidade; Zumber nos testes com 9 m, 3 dados de vida d6 e CA calculada
  12; no descanso longo, dados de vida pela edição de cada classe (metade em 2014, todos em 2024 e próprias).
- 2026-12-01 — **4.1 feita:** git iniciado (sem commit), TypeScript 6.0.3, Zod 4.6.7, Vitest 5.1.0.
- 2026-12-01 — **4.2 feita** (75 testes), revisada por um `reviewer` Opus. Decidido: PV máximo 0 = "sem PV
  definido"; condições por código em inglês, exaustão só no número, defesas como texto; observações em Magias.
- Dados reais vistos no Roll20: saves sem proficiência; pronomes Ele/Dele; XP 0/2700.

## Próximos passos (volátil)

000. **Fase 8 feita em 2026-12-01/02** (`docs/plano-fase-8.md`, 707 testes, build ok): as cinco abas que faltavam (Inventário,
   Magias, Características, Anotações, Sobre) leem e gravam no `sheet_data`, sem migration. Revisada por dois `reviewer` Opus,
   achados corrigidos. **Falta o Manuel conferir cada aba no navegador logado**; o Manuel confirmou só o aviso de preparadas
   (precisa pôr o limite na engrenagem, que começa vazio). **A fase 9 só começa a pedido dele.** Armadilhas novas: as abas ficam
   todas montadas, então cada aba usa prefixo próprio de chave de editor (`item:`, `spell:`, `slots:`, `pact:`, `trait:`,
   `note:`, `category:`, `about:`) e de `id` de elemento (Características usa `edit-trait-*`, o Combate `edit-feature-*`);
   texto livre que grava a cada tecla usa `components/sheet/free-text.tsx` (ressincroniza com a ficha adotada de outra aba);
   `useFocusTarget` aceita um `fallback` para quando a seção some.

00. **Fase 7 planejada e aprovada em 2026-12-01** (`docs/plano-fase-7.md`): revisão inteira no banco, colunas de resumo
   para a lista, importação manual do `localStorage`, sessão com porta `SheetStore`. **7.1 feita:** migration `characters` aplicada no projeto
   (`db push --remote`) e `supabase/tests/characters-rls.sql` passou (`pnpm supabase db query --remote -f ...`):
   dono lê e altera, revisão só o banco incrementa, outro usuário e `anon` sem acesso. **7.2 feita** (531 testes):
   `state/sheet-store.ts` (porta `SheetStore` com `read`/`write(raw, known)`, versão opaca; adaptador `localSheetStore`)
   e `sheet-session` assíncrona: um envio por vez, `epoch` ignora resposta de antes de trocar de versão, `flush()`
   devolve true até a gravação terminar (o aviso ao sair passa a aparecer também com PV pendente). Falta conferir
   no navegador (Manuel). **Conferido pelo Manuel:** editar e recarregar na mesma
   guia funciona (a guia anônima ainda mostra o exemplo: o `localStorage` é por navegador, esperado até a 7.4).
   **7.3 feita** (559 testes): `services/` com `summary.ts` (resumo e `toRow`), `supabase-sheet-store.ts` (versão =
   `revision`, `update ... eq revision`; normaliza a ordem das chaves do JSONB), `character-service.ts` (listar,
   criar, duplicar, excluir) e `fake-supabase.ts` (tabela em memória para os testes); tipos gerados em
   `src/lib/supabase/database.types.ts`. Só testado com o fake: a primeira prova contra o banco real é a 7.4.
   **7.4 implementada** (563 testes, build ok; falta o teste do Manuel no banco real): `/characters/[id]` (servidor
   confere sessão e existência; cliente lê e grava pelo `supabaseSheetStore`), `SheetProvider` recebe `store` e relê
   ao voltar o foco (`focus`, `visibilitychange`, `pageshow`); sessão ganhou `example` opcional, estado
   `unavailable` e `reload()`; `/` e `src/app/create-example.ts` são **provisórios** (abrem o último personagem ou
   criam o exemplo) e saem na 7.5. `localSheetStore` só é usado nos testes agora.
   **Conferido pelo Manuel (banco real):** a edição feita numa janela aparece na janela anônima depois de logar, ou
   seja, a persistência funciona. Achado: login → `/` que redirecionava para `/characters/[id]` deixava a tela em
   branco com o "Rendering" do Next rodando (redirecionamento de ação seguido de outro redirecionamento); o `/`
   provisório agora lista os personagens, sem redirecionar. **Armadilha:** não encadear `redirect()` logo depois do
   `redirect()` do login; o dashboard da 7.5 deve renderizar em `/` direto.
   Login sem travar confirmado pelo Manuel. **Commit da 7.1–7.4 feito por ele.**
   **7.5 implementada** (587 testes, build ok; falta o teste do Manuel): `/` é o dashboard (lista lida no servidor,
   busca sem acento, filtro por classe, ordem, duplicar, excluir com confirmação no card, estados vazio, carregando
   e erro), `/characters/new` (formulário curto validado por `dashboard/new-character.ts`), "Personagens" da barra
   da ficha é link e respeita o editor alterado; saiu o `/` provisório e o `create-example.ts`. Regras puras em
   `dashboard/list.ts`. Sem testes de componente (não há jsdom): a tela foi verificada só por tipos, lint e build.
   "Duplicar" da barra da ficha segue "em breve" (duplica-se pelo dashboard). Etapa atual: conferir a 7.5 com o
   Manuel; depois 7.6 (importar a ficha do navegador).
   **7.5 confirmada pelo Manuel. 7.6 adiada por decisão dele** (importar o `localStorage` fica em "Pendências
   futuras" do `docs/plano-fase-7.md`; a parte "copiar antes de restaurar" deixou de existir). Etapa atual: 7.7
   (revisão por `reviewer` Opus, teste na Vercel, fechamento).
   **7.7, rodada 1 da revisão** (dois `reviewer` Opus, Spec e Padrões; 598 testes, build ok depois das correções):
   corrigidos a leitura do `resync` que cruzava com um envio (`activity` em `sheet-session`, com teste que falha sem a
   correção), gravar antes de sair (`flushNow`, `useLeaveSheet`; "Personagens" e "Sair" esperam a gravação), ficha
   apagada em outra aba (`unavailable` em vez de conflito sem saída), barra nas telas "A ficha não abriu", `exists()`
   no serviço, foco nos cards, "editada há" sem divergência de hidratação e textos. **Achado no banco real:**
   `authenticated` tinha todos os privilégios (inclusive TRUNCATE) mesmo com "Grant API access" desligado; migration
   `characters_grants` revoga e concede só as quatro operações (**falta o Manuel aplicar com `db push --remote` e
   rodar o teste de RLS**). Cada migration que cria tabela repete esse revoke/grant.
   **Rodada 2 (decisões do Manuel, aplicadas):** `services/browser-services.ts` (componentes não montam o cliente);
   `example`/`restoreExample`/`canRestore` removidos da sessão e `InvalidSheet` sem restaurar; o adaptador do
   `localStorage` virou suporte de teste (`state/fake-local-store.ts`); `lib/supabase/timeout-fetch.ts` (15 s, só no
   cliente do navegador) para um pedido sem resposta virar erro com "Tentar de novo". Migration `characters_grants`
   aplicada e teste de RLS passou. 602 testes, build ok.
   **Fase 7 fechada em 2026-12-01:** o Manuel testou no navegador (sair logo após editar, ficha apagada em outra aba,
   dashboard). Falta só o teste na URL da Vercel depois do push. **A fase 8 só começa a pedido dele.** Para a fase 8:
   cada migration que cria tabela repete o revoke/grant de `characters_grants`; regenerar `database.types.ts`; o
   `sheet_data` continua com `schemaVersion` e `loadSheet` é o ponto de migração.

0. **Fase 6 iniciada em 2026-12-01** a pedido do Manuel (`docs/plano-fase-6.md`): Supabase só na nuvem, login por
   e-mail e senha, variáveis no `.env` (não `.env.local`), `.env.example` só com nomes. Manuel é novo no
   Supabase: ir devagar, explicando cada passo. 6.1 e 6.2 feitas (projeto no Ohio/us-east-2,
   cadastro público desligado, usuário criado, pacotes `supabase-js` 2.119.0 e `ssr` 0.12.7, `.env` válido).
   6.3 feita (510 testes): `src/lib/supabase/` (config, client, server, session) e `src/proxy.ts`; o proxy só renova
   a sessão, a proteção das rotas é o 6.5. 6.4 feita (514 testes): `/login`, `signIn`/`signOut` em
   `src/modules/auth/`, botão "Sair" na barra da ficha; login e saída testados pelo Manuel com a conta real.
   6.5 feita (518 testes, build ok): sem sessão tudo vai a `/login`, com sessão `/login` vai à ficha (`access.ts`,
   `session.ts`, `requireSession` nas páginas); testada pelo Manuel. 6.6 feita: CLI 3.2.0 via `pnpm supabase`, `supabase/`
   com a migration `baseline` aplicada no projeto (`db push --remote`). 6.7 feita: deploy na Vercel (Hobby, repositório
   importado, só as duas variáveis); Manuel testou na URL pública: sem sessão cai no login, entra, sai. **Fase 6
   fechada.** Fase 7 só a pedido dele. Site URL e Redirect URLs do Supabase ficam no padrão
   (localhost): não afetam o login por senha; só ajustar se um dia entrar fluxo por e-mail (recuperação de senha,
   link mágico) ou login social. Não confirmado: Node 24 nas configurações da Vercel. A ficha segue no `localStorage` de cada
   navegador; a pendência herdada ("Restaurar o exemplo") fica para a fase 7.

1. Pergunta aberta: adotar Drizzle? O Manuel pediu análise sem concordar por concordar (2026-12-01). Parecer:
   não é necessário no MVP; nunca substituiria o Zod do `sheet_data`. No pós-MVP, o uso que o Manuel quer (ter
   os dados do 5eTools à mão, talvez sem armazenar) **também não pede ORM**: arquivos JSON em local privado ou
   uma tabela com JSONB bastam. Só passaria a pesar com conteúdo normalizado em várias tabelas, transações ou
   se aprender Drizzle for um objetivo. Dados do 5eTools têm texto de livro: nunca no repositório público.
2. **4.3 feita** (2026-12-01, 110 testes): atributos, proficiência, salvaguardas, perícias, passivas, iniciativa,
   ferramentas e dados de vida. Seams aceitos: schemas, cálculos e ações.
3. **4.4 feita** (149 testes): CA, deslocamento, estado dos PV, ataque, CD, texto do dano e conjuração.
4. **4.5 feita** (209 testes): conversão e leitura de distância e peso, carga e equipamento.
5. **4.6 feita** (249 testes): dano, cura, PV temporários, descansos e usos, em `actions/`. Dados de vida em
   2014 pela metade do total das classes de 2014. Aberto: reduzir a exaustão no descanso longo?
6. Descanso longo reduz 1 nível de exaustão (decidido).
7. **Fase 4 fechada** (298 testes). Decidido: definir o PV máximo pela primeira vez enche o atual; ferramentas
   com outro bônus e valor manual.
8. **Fase 5 aprovada** em 2026-12-01 (`local/plano-fase-5.md`, com as propostas como escritas; a revisão por
   `reviewer` ainda pede ok no 5.7). **5.1 feita:** Next.js 16.4.6, tokens e fontes; build, typecheck, lint e
   298 testes passando. `@types/node` em 24.19.2 (a mais nova tinha menos de duas semanas).
9. **5.2 feita** (ficha em leitura, 311 testes). Decidido em 2026-12-01, vendo a ficha real ao lado da Grenze:
   **manter a Grenze Gotisch**, mesmo com a leitura de "Anotações", "Destreza" e "CA" apontada. Não reabrir.
   Densidade e largura em 1920: sem comentário do Manuel.
10. **5.3 feita** (369 testes): PV, descansos, usos, inspiração e salvamento no navegador. Próxima: **5.4** (editor
    na linha e aba Combate).
- Salvamento: a lógica está em `state/sheet-session.ts`, sem React e testada com relógio falso (o plano previa só
  `useState`); o provider só liga os eventos do navegador. Estados a mais que o plano: pendente e **conflito** (outra
  aba salvou com mudança pendente aqui: "Usar a outra versão" ou "Manter a minha").
11. **5.4 feita** (420 testes): aba Combate, editor na linha, rascunho, remoção, ajuste de acerto e CD, maestria.
    Próxima: **5.5** (ajustes avançados, identidade, configurações).
- Um editor por vez: `state/editor-slot.ts` + `editor-provider.tsx`. Mudar de tela usa `editor.leave()`. Com editor
  aberto (mesmo sem alteração), outra aba salvando vira conflito (`session.hold`); "Usar a outra versão" fecha o
  editor e o rótulo avisa quando há edição a descartar.
- Peças prontas para o 5.5 e o 5.6: `ui/inline-editor`, `ui/field`, `ui/dialog`, `adjust/override-dialog`,
  `forms/resource.ts`, `saveResource`/`removeResource`/`resourceUsers` (a edição de recursos é do 5.6).
- Do wireframe, sem conferência nas regras: a lista das ações padrão (marcada lá como exemplo).
12. **5.5 feita** (458 testes): sete ajustes, configurações e edição da identidade. Próxima: **5.6** (colunas
    laterais: recursos, defesas, condições, sentidos, ferramentas, proficiências, marcador das perícias).
- Ajuste em diálogo não ocupa o editor único: abre mesmo com editor alterado (nada se perde) e trava a recarga por
  outra aba (`session.hold()` conta quantos estão abertos). Filtro e busca do Combate só são barrados por editor da
  própria aba (`leave()` em `combat-tab.tsx`): um editor novo nas colunas precisa de outro prefixo de chave.
- PV máximo aceita 0 no ajuste ("sem PV definido"), embora o wireframe pedisse a partir de 1.
13. **5.6 feita** (495 testes): colunas laterais editáveis. Próxima: **5.7** (acabamento: teclado, `ui-check`,
    larguras, revisão por `reviewer` com o ok do Manuel, `DESIGN.md` se o uso pedir).
- Painéis de etiquetas e sentidos gravam na hora e ocupam o editor único (`panel:*`, nunca "alterado"); sair do
  campo grava o digitado. Etiqueta e sentido saem sem confirmação, como no wireframe; registro (recurso,
  ferramenta) confirma.
14. **5.7 feita** (2026-12-01, 507 testes). Revisão por um `reviewer` Opus: 6 achados, todos corrigidos (sem
    segunda rodada). **Fase 5 aprovada por enquanto** pelo Manuel (2026-12-01); ajustes de uso podem voltar.
    **A fase 6 não começa sem pedido dele.**
- Mudou com a revisão: sair da página avisa quando algo se perderia (não gravou, ou editor alterado); um conflito
  sem mudança própria acaba ao fechar o editor; a aba que volta do bfcache relê o salvo; id novo por
  `schema/new-id.ts` (funciona sem HTTPS).
- Para as fases 6 e 7: antes de "Restaurar o exemplo", oferecer copiar o conteúdo salvo (com mudança de schema sem
  migração, a ficha real cai nessa tela); com armazenamento bloqueado, dizer que o que aparece é o exemplo.
- Não conferido: a janela de aviso ao fechar (o painel embutido não a mostra), bfcache em produção, leitor de tela.
- Armadilha: no navegador em segundo plano, sem foco na janela, `focus()` não dispara `blur`; testar saída de
  campo com clique real. Um botão ao lado de campo que grava no `blur` precisa de `onMouseDown` com
  `preventDefault`, senão o conteúdo cresce e o clique se perde.
- Decisões do 5.2: medalhão com corte fixo de 14 px (a porcentagem esticava em tela larga); todas as abas em "em
  breve" até o 5.4; `DerivedValue` mostra o número e `OverrideNote` a linha "editado · calc.", posicionada por quem
  usa.
- Armadilhas do 5.1: `agentRules: false` no `next.config.ts` impede o Next de escrever no `CLAUDE.md`. Espaçamento
  com base 4 px: a escala 1–7 do `DESIGN.md` é `1 2 3 4 6 8 12` no Tailwind.
