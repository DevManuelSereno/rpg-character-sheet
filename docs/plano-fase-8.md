# Plano da fase 8 — Ficha completa (as cinco abas que faltam)

> **Aprovado em 2026-12-01; etapas 8.1 a 8.7 feitas em 2026-12-01 e 2026-12-02.** Uma etapa por vez, com o ok entre elas. O repositório é
> público: dados de teste inventados, texto de livro pago não entra, texto do SRD entra com a atribuição CC-BY-4.0.

**Objetivo:** as abas Inventário, Magias, Características, Anotações e Sobre deixam de ser "Em breve" e passam a ler e
gravar no banco, com os cálculos da fase 4.
**Fora desta fase:** imagens (fase 9), compêndio e validação da multiclasse (P1), inventário → ataques (P2), efeitos
(P3), rolagem (P4), mobile, "Duplicar" da barra da ficha.
**depende de:** fase 7 e os wireframes `docs/wireframes/3.3-magias.html`, `3.4-inventario.html`, `3.5-caracteristicas.html`.

## O que já existe

- **Schemas completos** em `schema/` (`inventory.ts`, `spells.ts`, `story.ts`, `combat.ts`) e todos já dentro do
  `sheet_data`. **Esta fase não deve precisar de migration nem de `schemaVersion` novo**; se aparecer campo faltando,
  paro e levo ao Manuel antes (mudar schema é mudar a ficha salva).
- **Cálculos** em `calc/inventory.ts`, `calc/spells.ts` e `calc/units.ts`, com testes.
- **Peças de UI** da aba Combate: linha que expande, editor na linha, rascunho, editor único (`editor-slot`),
  diálogo, ajuste avançado e `forms/` com validação por registro.
- **Ações** (`actions/records.ts`, `traits.ts`): padrão de salvar e remover registro por id, a reaproveitar.
- Os placeholders estão em `components/sheet/sheet-tabs.tsx` (lista `SOON`).

## Decisões a confirmar

1. **Ordem das etapas:** Inventário primeiro (mais regra e já com a CA calculada dependendo do equipado), depois Magias,
   Características, Anotações e Sobre. *Recomendo assim: o inventário muda a CA do cabeçalho, então o risco aparece cedo.*
2. **Regras de equipar em `actions/`**, não no componente: equipar outra armadura ou escudo tira o anterior; desmarcar
   `attuned` quando `requiresAttunement` é desligado; trocar o tipo do item preserva o que é comum e descarta só o que
   é do tipo antigo. *São as pendências levantadas na revisão da fase 4.*
3. **Sem testes de componente** (não há jsdom): regra em função pura com teste; tela verificada por tipos, lint, build e
   roteiro no navegador com o Manuel, como na 7.5.

## Etapas

| Etapa | Conteúdo | depende de | → verificar |
|---|---|---|---|
| 8.1 | **Regras puras do inventário** em `actions/`: equipar com exclusão (armadura e escudo), sintonização, troca de tipo, totais de peso e valor por linha, leitura de valor com vírgula, 7,5 kg por ponto de Força | — | testes novos; a CA calculada muda ao equipar; troca de tipo mantém nome, peso e quantidade |
| 8.2 | **Aba Inventário** (wireframe 3.4): moedas, carga verde/amarela/vermelha, lista com linha e editor, equipar, sintonizar, "outras posses", capacidade manual | 8.1 | roteiro do 3.4; peso 60 kg para Força 8; recarregar mantém; unidade lb/kg respeitada |
| 8.3 | **Regras puras de magias** em `actions/`: espaços usados e recuperação no descanso (incluindo pacto), limite de preparadas que avisa e não impede, `alwaysPrepared` ⇒ preparada | — (independente da 8.1) | testes novos; descanso curto recupera só o pacto; longo recupera tudo |
| 8.4 | **Aba Magias** (wireframe 3.3): uma linha de conjuração por classe, espaços e pacto, lista por círculo, ★, truques sem marcador, observações | 8.3 | roteiro do 3.3; CD e ataque de magia batem com o Zumber (CD 14, +6) |
| 8.5 | **Aba Características** (wireframe 3.5): reaproveita o registro de habilidade do Combate (um registro só, com custo de ação); filtros e busca | 8.2 (padrões de lista) | uma habilidade editada aqui aparece no Combate e vice-versa |
| 8.6 | **Abas Anotações e Sobre**: categorias iniciais, nota por categoria, Sobre em leitura com edição por bloco | 8.5 | roteiro do 3.5; excluir categoria com notas pede confirmação |
| 8.7 (feita) | **Fechamento:** revisão por `reviewer` Opus (consistência entre abas, regras de equipar, perda de dado), `ui-check`, personagem complexo criado do zero e persistido por inteiro, build, memória | 8.2, 8.4, 8.5, 8.6 | critério da fase 8 do `plano-etapas.md` |

8.1 e 8.3 são independentes; vou na ordem da tabela. Cada etapa de tela termina com roteiro no navegador, feito junto
com o Manuel, antes da seguinte.

## Cuidados

- Um editor por vez (`editor-slot`): editor novo nas colunas ou abas precisa de prefixo de chave próprio, e o filtro
  de cada aba só é barrado por editor da própria aba.
- Edição em diálogo não ocupa o editor único (`session.hold()`); o conflito com outra aba segue as regras da fase 7.
- Valor derivado nunca vai para o banco; sobrescrita manual fica registrada à parte.
- Antes de qualquer commit: conferir o que entra e procurar segredo. Commit só a pedido do Manuel.

## Resultado (2026-12-02)

- As seis abas da ficha são reais; nenhuma migration nem mudança de `schemaVersion`. 707 testes, typecheck, lint e build passam.
- Os seams reais ficaram menores que o plano: equipar com exclusão, sintonização, 7,5 kg por ponto de Força, espaços, descansos e a contagem de preparadas já existiam em `calc/` e `actions/rest.ts` desde a fase 4.
- Desvios do plano: o editor do pacto ficou na aba Magias (8.4), não na 8.5; o editor de habilidade é compartilhado com o Combate e ganhou "Detalhe da origem" e "Regras"; "Observações" das magias entrou na 8.7, vindo da revisão.
- Revisão (8.7): dois `reviewer` Opus. Corrigidos: texto livre ("Outras posses", "Observações") que sobrescrevia a versão adotada de outra aba (`components/sheet/free-text.tsx`); foco perdido ao cancelar ou remover em Magias e ao encerrar sintonização; aviso "X foi desequipado para equipar Y"; capacidade manual no padrão de valor editado; capacidade salva relida do texto arredondado; vermelho de dano fora de CA e efeito de magia.
- Fica como observação: o inventário não tem cabeçalho de colunas e a quantidade vem depois do peso (o `side` do `ListRow`); abrir um editor reabre todas as seções recolhidas nas abas novas; o aviso de "desequipado" não aparece quando o equipado muda pelo editor do item.
- Não verificado no navegador: tudo isso foi conferido só por testes, tipos, lint, build e leitura de código. O roteiro por aba é do Manuel.
