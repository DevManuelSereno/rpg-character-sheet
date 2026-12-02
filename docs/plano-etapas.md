# Plano de etapas — sheet-maker

> Plano vivo. Cada fase traz `depende de:` e `→ verificar:`. Uma fase por vez, com o ok do Manuel entre elas.
> Só a fase atual está detalhada em passos; as outras serão quebradas quando chegarem.
> Criado em 2026-11-30. O plano detalhado de cada próxima fase nasce em `docs/`. Caminhos `local/` são material
> antigo, fora do git: só existem na máquina em que foram criados.

## Visão geral

| # | Fase | Status |
|---|---|---|
| 0 | Contexto do projeto (`CLAUDE.md`, memória, registro no vault) | feito |
| 1 | Análise da ficha 2024 do Roll20 | feito (`local/analise-roll20.md`) |
| 2 | **Direção visual** | feito (`DESIGN.md`, aprovado em 2026-11-30) |
| 3 | **Wireframes** | feito (3.1 a 3.6 aprovados em 2026-12-01) |
| 4 | **Domínio: tipos, schemas e cálculos** (sem UI) | feito em 2026-12-01 (`local/plano-fase-4.md`) |
| 5 | **Protótipo de alta fidelidade** (Next.js, dados mockados) | feito: aprovada por enquanto em 2026-12-01 (`local/plano-fase-5.md`) |
| 6 | Infraestrutura: Supabase, Vercel e login | feito em 2026-12-01 (`docs/plano-fase-6.md`) |
| 7 | Persistência: banco, dashboard e autosave | feito em 2026-12-01 (`docs/plano-fase-7.md`; importação do navegador adiada) |
| 8 | Ficha completa integrada ao banco | feito em 2026-12-02, falta o roteiro no navegador (`docs/plano-fase-8.md`) |
| 9 | Imagens (Storage) | — |
| 10 | Refinamento e exportação para PDF (fim do MVP) | — |
| P1+ | Pós-MVP: fontes externas, inventário → ataques, efeitos, rolagem, mobile | — |

As fases 2–5 são o "estética primeiro". A 4 não depende da 2 nem da 3 e pode andar em paralelo, se fizer sentido.

---

## Fase 2 — Direção visual (detalhada)

**Objetivo:** sair com uma identidade própria definida e escrita (paleta, tipografia, tokens e estilo dos
componentes base), validada pelo Manuel, antes de desenhar telas.
**Entrega:** `DESIGN.md` na raiz do projeto (camada 2 do padrão de contexto do vault) e uma página-amostra
visual com os componentes no estilo escolhido.
**Ferramenta:** skill `core-design`, que decide a prioridade (pedido > design system do projeto > gosto do
Manuel) e roteia para as skills de design.
**O que já existe:** o `knowledge/design/` do vault está quase vazio (tokens, não-fazer e componentes sem
registro), então o gosto do Manuel ainda precisa ser levantado. Isso é o passo 2.1.

### 2.1 Levantar referências e gosto
- O Manuel traz referências que ele gosta, de fichas, apps e jogos (não só RPG), e o que não gosta.
  Vale print, link ou nome.
- Perguntas a responder: tema escuro, claro ou os dois? Quanto "temático de fantasia" (de sóbrio a
  pergaminho e ornamento)? Densidade (compacta como a do Roll20 ou mais arejada)?
- O que tiramos do Roll20 é a **organização**, não o visual (escuro com vermelho e dourado, dragão na borda).
- depende de: nada
- → verificar: as respostas estão registradas em `local/` e o Manuel confirma o resumo.

### 2.2 Propor 2–3 direções estéticas
- Cada direção traz um nome, uma frase de intenção, uma paleta curta, um par de fontes e um exemplo de
  "card de atributo + card de HP + linha de ataque" renderizado.
- As direções precisam ser de fato diferentes umas das outras, não variações do mesmo tema.
- Formato: uma página HTML de comparação, lado a lado, com dados reais do Zumber.
- depende de: 2.1
- → verificar: o Manuel escolhe uma direção (ou uma mistura, dizendo o que vem de cada uma).

### 2.3 Tipografia
- Uma fonte de dados e textos, muito legível, com **algarismos tabulares** para os números ficarem alinhados.
- Uma fonte de personalidade para títulos (só em títulos, nunca em texto corrido).
- Testar acentuação do pt-BR, sinais (`+2`, `−1`), dados (`1d8+4`) e unidades (`18 m`, `60 ft`, `4 □`).
- Fontes gratuitas (Google Fonts ou equivalente).
- depende de: 2.2
- → verificar: amostra renderizada com textos reais da ficha; o Manuel aprova.

### 2.4 Paleta e tokens
- Tokens em CSS variables (base no `dnd-sheet-ui-doc.md`, 7.3): fundo, superfícies, bordas, texto
  principal e secundário, destaque, e semânticas de sucesso, aviso e perigo.
- Cores com significado na ficha: dano e cura, HP (cheio, ferido, crítico), proficiência, valor sobrescrito
  à mão, estados de salvamento (salvando, salvo, erro, pendente).
- Contraste WCAG AA, e nenhum estado comunicado só por cor (sempre com ícone ou texto junto).
- Espaçamento, raios de borda e sombras.
- depende de: 2.2
- → verificar: checagem de contraste por script; o Manuel aprova a amostra.

### 2.5 Componentes base no estilo escolhido
Só os que se repetem na ficha toda:
- Card e painel de seção, com título.
- Cabeçalho de seção com "+", com o **"+" bem separado da área de expandir** (lição do Roll20).
- Linha de lista compacta, que expande para a descrição, e o editor inline (lápis).
- Campo numérico inline.
- Marcador de proficiência.
- Indicador de "valor sobrescrito à mão".
- Tags.
- Marcadores de uso (espaços de magia, recursos).
- Estado vazio.
- Modal "avançado".
- Indicador de autosave.
- Abas.

Ícones da biblioteca Lucide (doc de UI, 4.5). Cada componente com todos os estados: normal, hover, foco,
selecionado, desabilitado, expandido, carregando, erro e sucesso.
- depende de: 2.3, 2.4
- → verificar: página-amostra com todos os componentes e estados; navegação por teclado funcionando.

### 2.6 Escrever o `DESIGN.md`
- Conteúdo: tokens com os valores exatos, tipografia, regras de uso, os componentes base e as decisões
  visuais com o motivo de cada uma.
- O que for gosto do Manuel e servir para outros projetos é **sugerido** para o `knowledge/design/` do
  vault, nunca gravado lá sem ok.
- depende de: 2.5
- → verificar: o Manuel lê e aprova; o `CLAUDE.md` passa a apontar para o `DESIGN.md`.

**Fora desta fase:** layout das telas (fase 3), código da aplicação (fase 5) e animações elaboradas.

---

## Fase 3 — Wireframes (detalhada em 2026-12-01)

**Objetivo:** decidir a estrutura das telas (o que vai onde, o que expande, o que edita) sem acabamento visual.
**Entrega:** uma página HTML em tons de cinza por passo, em `docs/wireframes/` (estilo comum em `wire.css`,
servidor "wireframes" no `.claude/launch.json`, porta 8766).
**Fora desta fase:** cores, fontes e ornamentos (já estão no `DESIGN.md`), código da aplicação, tablet e mobile.
**depende de:** fase 1 e 2.2 (feitas).

Os passos 3.1 e 3.2 são o escopo do protótipo (doc de UI, seção 12). Decisão de 2026-12-01: **a fase 3 termina
inteira antes da fase 4**, porque os wireframes definem os campos que os tipos e schemas vão precisar.

### 3.1 Estrutura geral, colunas, navegação e cabeçalho
Barra superior, cabeçalho (identidade, edição com multiclasse, PV, atributos, CA e afins), as duas colunas
laterais, as abas e o indicador de salvamento. Larguras de 1280 a 1920.
- depende de: nada
- → verificar: o Manuel escolhe a variante de cabeçalho e responde as perguntas em aberto.

### 3.2 Aba Combate
Ataques, ações, ações bônus, reações e ações livres: linha, expandida, editor, rascunho, vazio e o modal avançado.
- depende de: 3.1
- → verificar: o Manuel aprova a tela.

### 3.3 Aba Magias
- depende de: 3.2 (reaproveita linha e editor)
- → verificar: o Manuel aprova a tela.

### 3.4 Aba Inventário
- depende de: 3.2
- → verificar: o Manuel aprova a tela.

### 3.5 Abas Características, Anotações e Sobre
Inclui os editores das colunas laterais, que o 3.1 e o 3.2 não desenharam: recurso, defesas, condições,
sentidos, ferramentas, proficiências e idiomas, e maestria de armas. Inclui também o editor dos espaços de
magia de pacto, que faltou no 3.3.
- depende de: 3.2
- → verificar: o Manuel aprova as três abas e os editores.

### 3.6 Dashboard, criação de personagem e login
Inclui os modais avançados do cabeçalho e das perícias (atributo, salvaguarda, perícia, CA, iniciativa,
deslocamento e proficiência: base, bônus, notas e valor manual) e as configurações da ficha. Ainda não foram
desenhados e definem campos da fase 4.
- depende de: 3.1
- → verificar: o Manuel aprova as telas.

---

## Fase 4 — Domínio: tipos, schemas e cálculos (detalhada em 2026-12-01)

Plano de implementação em `local/plano-fase-4.md`.

| Etapa | Conteúdo | depende de | → verificar |
|---|---|---|---|
| 4.1 | Preparação: projeto TypeScript, Vitest, Zod, git | — | testes e typecheck rodam |
| 4.2 | Modelo de dados e schemas (maior risco) | 4.1 | ficha vazia e do Zumber válidas |
| 4.3 | Atributos, perícias, salvaguardas, passivas | 4.2 | números do Zumber |
| 4.4 | CA, ataques e conjuração | 4.3 | +4, `1d4+2`, +6, CD 14 |
| 4.5 | Unidades, carga e equipamento | 4.3 | 60 kg para Força 8; conversões |
| 4.6 | Dano, cura, descansos e usos | 4.3 | descanso recupera o esperado |
| 4.7 | Conferência e revisão da fase | 4.4, 4.5, 4.6 | suíte verde; campos dos wireframes cobertos |

---

## Fases seguintes (resumo, detalhadas quando chegarem)

### Fase 5 — Protótipo de alta fidelidade (detalhada em 2026-12-01)

Plano de implementação em `local/plano-fase-5.md`. Ficha do Zumber com dados de exemplo (cabeçalho, atributos,
Combate, navegação, colunas), edição local, sem banco. depende de: 2, 3 e 4.

| Etapa | Conteúdo | depende de | → verificar |
|---|---|---|---|
| 5.1 | Next.js, tokens e fontes | — | página no estilo; build, testes e lint |
| 5.2 | Ficha em leitura | 5.1 | números certos; layout do 3.1 |
| 5.3 | Estado, salvamento no navegador e PV | 5.2 | recarregar mantém; erro visível |
| 5.4 | Editor na linha e aba Combate | 5.3 | roteiro do 3.2 |
| 5.5 | Ajustes avançados, identidade, configurações | 5.3, 5.4 | roteiro do 3.6 |
| 5.6 | Colunas laterais | 5.4 | roteiro do 3.5 |
| 5.7 | Acabamento, `ui-check` e revisão | 5.5, 5.6 | o Manuel usa e aprova |

### Fase 6 — Infraestrutura
- Projeto no Supabase, variáveis de ambiente, clientes `@supabase/ssr`, primeira migration e deploy na Vercel.
- Login individual sem cadastro público, rotas protegidas no servidor.
- Os passos que só o Manuel pode fazer (criar conta, painel, credenciais) ficam com ele.
- Herdado do protótipo (aqui ou na 7): antes de "Restaurar o exemplo", oferecer copiar o conteúdo salvo, porque
  com mudança de schema sem migração a ficha real cai nessa tela; com o armazenamento bloqueado, dizer que o que
  aparece é o exemplo.
- depende de: 5.
- → verificar: login funcionando na URL da Vercel; uma rota interna sem sessão redireciona para o login.

### Fase 7 — Persistência
- Tabela `characters` com RLS.
- Dashboard (listar, criar, duplicar, excluir, buscar).
- Autosave com debounce e os estados de salvamento.
- depende de: 6.
- → verificar: editar, recarregar e o dado continua lá; uma resposta antiga não sobrescreve uma recente; RLS testado.

### Fase 8 — Ficha completa
As abas que faltam (Magias, Inventário, Características, Notas, Sobre), integradas ao banco e aos cálculos.
- Pendências do inventário levantadas na revisão do modelo: trocar o tipo de um item remonta o objeto; tipos que
  se equipam (arma, armadura, escudo) e desmarcar `attuned` quando o item não pede sintonização são regras fora do
  componente, como os totais de peso e valor da linha e os 7,5 kg por ponto de Força; ler o valor do item com
  vírgula; só reler distância ou peso quando o texto mudar, porque a exibição arredonda.
- depende de: 7, e os wireframes delas (fase 3).
- → verificar: um personagem complexo, criado do zero, persistido por inteiro.

### Fase 9 — Imagens
Bucket privado, upload de retrato e de itens, URLs assinadas, exclusão sem deixar arquivo órfão.
- depende de: 7.
- → verificar: imagem não abre sem sessão; excluir o personagem apaga os arquivos.

### Fase 10 — Refinamento e PDF
Exportação para PDF, estados de erro e carregamento, revisão de UX e rotina de backup (banco e imagens).
- depende de: 8, 9.
- → verificar: critérios de aceitação do doc de UI (seção 11) e do doc do Supabase (seção 13).

---

## Pós-MVP (ordem a decidir)

- **P1 — Fontes externas de conteúdo:** 5eTools e/ou API de D&D, 2014 e 2024.
  - Retoma a parte "Content Engine" do `dnd-sheet-doc-2.md` (seções 2–3), que continua válida com o
    Postgres: importar e normalizar, sem consultar a fonte a cada abertura; a ficha guarda uma cópia do
    que usa; licença e origem registradas.
  - Antes de escolher a fonte, pesquisar as APIs disponíveis e o que a licença de cada uma permite.
  - Inclui "adicionar do compêndio" e a validação da multiclasse.
- **P2 — Inventário → ataques:** a arma do inventário gera o ataque.
- **P3 — Efeitos e modificadores:** o sistema "Modifiers" do Roll20, adaptado.
- **P4 — Rolagem de dados** (2D, sem dados 3D).
- **P5 — Mobile.**
- **Arquivado:** RAG, Ollama, servidor doméstico (resto do `dnd-sheet-doc-2.md`).
