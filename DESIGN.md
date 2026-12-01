---
version: alpha
name: Salão de Pedra
description: Ficha de personagem de D&D 5e, escura e imersiva — pedra entalhada, ouro velho e uma brasa acesa, com títulos em gótica e dados limpos.
---

# sheet-maker — design

## Overview

Uma ficha de personagem que parece guardada num salão de pedra iluminado por um braseiro. A pedra é fria e escura,
os títulos são entalhados em gótica e pintados de ouro velho, e a brasa só aparece onde há ação. O clima vem de perto
de Baldur's Gate 3, com a organização da ficha D&D 2024 do Roll20 (abas, colunas, listas compactas que expandem) e um
pouco da pegada escura com vermelho e dourado do Roll20.

O usuário é uma pessoa só, que cria e guarda os próprios personagens no desktop e no laptop. Jogar na mesa com a
ficha não é o foco e não restringe nada. Por isso a ficha pode ser **imersiva**, mas tudo o que se lê ou se confere
(números, modificadores, descrições) é **limpo**. O clima mora nas molduras, nas superfícies, nos títulos e nos
ornamentos. Os dados nunca pagam por ele.

É uma tela de trabalho (criar e editar), não uma vitrine: padrões conhecidos, nada de "momento herói".

## Colors

```yaml
colors:
  bg: "#0d0e10"
  surface: "#191b1e"
  surface-raised: "#22252a"
  surface-sunken: "#131417"
  row-hover: "#1f2226"
  border: "#363a40"
  border-soft: "#262a2f"
  border-control: "#727782"
  text: "#e7e2d8"
  text-muted: "#9a968e"
  text-disabled: "#7a776f"
  title: "#c9b07a"
  accent: "#d9542b"
  accent-hover: "#e8683f"
  on-accent: "#1a0f0a"
  accent-text: "#f07a52"
  damage: "#ef6b6b"
  heal: "#8fd0a8"
  hp-full: "#5fae7f"
  hp-wounded: "#d9a43b"
  hp-critical: "#d8453a"
  hp-temp: "#7fa8d9"
  load-ok: "#5fae7f"
  load-near: "#d9a43b"
  load-over: "#d8453a"
  proficient: "#c9b07a"
  override: "#86aecb"
  save-pending: "#d9a43b"
  save-saving: "#9a968e"
  save-ok: "#8fd0a8"
  save-error: "#ef6b6b"
```

Pedra, ouro velho e uma brasa.

- **Fundo** {colors.bg} e **painel** {colors.surface} são pedra quase preta, levemente fria; nunca preto puro.
  O **elevado** {colors.surface-raised} é campo, chip e hover. O **recuado** {colors.surface-sunken} é trilho de barra e editor aberto.
  O hover de linha de lista é {colors.row-hover}.
- **Texto** {colors.text} é osso claro, nunca branco puro. O **secundário** {colors.text-muted} rotula e descreve.
  O **desabilitado** {colors.text-disabled} é só para controle inativo (isento da regra de contraste).
- **Ouro velho** {colors.title} pinta títulos, números de destaque e o anel de foco. É a cor da identidade.
- **Brasa** {colors.accent} é escassa: botão principal, selo de nível, espaço de magia disponível, filete da aba ativa,
  brilho de hover. **Nunca é texto pequeno** (4,3:1). Quando precisa ser texto, é {colors.accent-text}.
  O texto sobre a brasa é {colors.on-accent}, escuro.
- **Bordas:** {colors.border} e {colors.border-soft} são divisórias decorativas. Todo campo editável usa {colors.border-control},
  com pelo menos 3:1 nas duas superfícies.
- **Cores com significado:**
  - dano {colors.damage}; cura {colors.heal};
  - PV saudável {colors.hp-full}, ferido {colors.hp-wounded}, crítico {colors.hp-critical}; PV temporários {colors.hp-temp};
  - carga dentro da capacidade {colors.load-ok}, perto do limite {colors.load-near}, acima {colors.load-over};
  - proficiência {colors.proficient};
  - **valor editado à mão** {colors.override}, o azul-aço que diz "isto não é o cálculo";
  - salvamento: pendente {colors.save-pending}, salvando {colors.save-saving}, salvo {colors.save-ok}, erro {colors.save-error};
    o conflito entre abas usa a cor de pendente.
- Contraste: texto ≥ 4,5:1 e gráfico ou borda de campo ≥ 3:1, medidos com o `contrast.py` do second-brain.
  Nenhum estado depende só da cor; sempre vem ícone ou palavra junto.
- Tema único: escuro. Não existe tema claro no MVP.

## Typography

```yaml
typography:
  name:
    fontFamily: Grenze Gotisch
    fontSize: 36px
    fontWeight: 500
    lineHeight: 1.05
  page:
    fontFamily: Grenze Gotisch
    fontSize: 32px
    fontWeight: 500
    lineHeight: 1.1
  panel:
    fontFamily: Grenze Gotisch
    fontSize: 24px
    fontWeight: 500
    lineHeight: 1.1
  short:
    fontFamily: Grenze Gotisch
    fontSize: 19px
    fontWeight: 500
    lineHeight: 1.2
  num-lg:
    fontFamily: IBM Plex Sans Condensed
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1
  num-md:
    fontFamily: IBM Plex Sans Condensed
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: IBM Plex Sans Condensed
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  data:
    fontFamily: IBM Plex Sans Condensed
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: IBM Plex Sans Condensed
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
  caption:
    fontFamily: IBM Plex Sans Condensed
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.08em
```

Duas famílias, com papéis que não se misturam.

- **Grenze Gotisch** é a voz entalhada: nome do personagem {typography.name}, título de página {typography.page},
  de painel {typography.panel}, nome de atributo e aba {typography.short}.
  - Só em títulos, nunca abaixo de 19 px, **nunca em caixa alta** (fica ilegível) e nunca em texto corrido.
  - O "A" maiúsculo é o glifo mais difícil de ler. Se incomodar na ficha real, a reserva é a **Grenze**: mesma família, sem o traço gótico.
- **IBM Plex Sans Condensed** carrega tudo que se lê ou se confere: números {typography.num-lg} {typography.num-md},
  descrições {typography.body}, linhas de dados {typography.data}, rótulos {typography.label} e legendas em caixa alta
  {typography.caption}.
  - Os algarismos já são tabulares: colunas de modificadores alinham sem configuração.
  - A condensada cabe bem na densidade da ficha.
- Nada abaixo de 12 px. Modificadores usam o sinal de menos verdadeiro (`−1`, U+2212), nunca o hífen.
- Unidades em texto: `18 m`, `60 ft`, `4 qd`. Metros é o padrão, e pés e quadrados também são aceitos. A Plex não tem o
  `□`, então quadrado é "qd".
- No app, carregar as fontes com `next/font` (evita o salto de layout da troca de fonte).

## Layout

```yaml
spacing:
  "1": 4px
  "2": 8px
  "3": 12px
  "4": 16px
  "5": 24px
  "6": 32px
  "7": 48px
```

- Base 4 px, de {spacing.1} a {spacing.7}. Densidade **média**: mais arejada que o Roll20, ainda com muita
  informação à vista. A densidade vai ser ajustada vendo a ficha real.
- Só desktop e laptop no MVP. O mobile fica para o fim, com prioridade baixa.
- A estrutura da ficha segue o Roll20:
  - cabeçalho com identidade, PV e atributos;
  - coluna esquerda com perícias e proficiências;
  - centro com abas (Combate, Magias, Inventário, Características, Anotações, Sobre);
  - coluna direita com recursos, defesas, condições e sentidos.
- Diferente do Roll20, a largura **acompanha a tela** em vez de ficar fixa e centralizada.
- O cabeçalho **rola com a página**, como no Roll20 (decisão do Manuel). Não é fixo.

## Elevation & Depth

A profundidade é de pedra **entalhada**, não de material flutuando.

- Painel: chanfro (luz no canto de cima e à esquerda, sombra embaixo e à direita) e uma sombra curta.
- Modal: o mesmo chanfro com sombra longa e fundo escurecido.
- Nada de vidro fosco, desfoque nem sombra colorida.
- O único brilho é a **brasa** ({colors.accent} a ~50%), em hover e foco de números e ações.

## Shapes

```yaml
rounded:
  sm: 4px
  md: 6px
  full: 999px
```

- Botão e campo {rounded.sm}; painel {rounded.md}; chip e tag {rounded.full}.
- **Octógono** é a forma da casa:
  - medalhões de atributo;
  - selo de nível;
  - marcadores de uso (espaços de magia, recursos);
  - o filete da aba ativa tem as pontas chanfradas.
- Não misturar outras formas "temáticas" (escudo, pergaminho rasgado, moldura com volutas).

## Motion & Micro-interaction

```yaml
motion:
  feedback:
    duration: 120ms
    timingFunction: "cubic-bezier(.2, .7, .2, 1)"
  content:
    duration: 200ms
    timingFunction: "cubic-bezier(.2, .7, .2, 1)"
```

- O movimento é curto e mecânico, como uma tampa de pedra deslizando.
- Hover, toggle e press usam {motion.feedback}; expandir, recolher, girar a seta e barra de PV usam {motion.content}.
- Nada quica nem passa de 300 ms. Ação repetida (gastar um espaço, alternar proficiência) não ganha animação de entrada.
- `prefers-reduced-motion` zera as durações e para o brilho do esqueleto de carregamento e o giro do "Salvando…".

## Voice & Content Strategy

- Tudo em **pt-BR**, com os termos de D&D em português ("Pontos de vida", "Proficiência", "Ação bônus", "Descanso longo").
  Conteúdo que só existe em inglês é aceito como está.
- O botão diz o que acontece: "Salvar", "Remover", "Adicionar o primeiro item". A confirmação cita o item
  ("Remover Adaga?") e oferece "Remover" e "Manter".
- Erro diz o que houve e como resolver, sem pedir desculpa: "Use um número de 0 a 24.", "Não foi possível salvar. Tentar de novo".
- Estado vazio convida a agir e diz o que vai aparecer ali.
- Valor editado à mão sempre mostra o calculado ao lado: "editado · calc. +5".

## Components

```yaml
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.sm}"
    height: 36px
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    height: 36px
  input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    typography: "{typography.data}"
    rounded: "{rounded.sm}"
    height: 36px
  tag:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: 28px
  section-add:
    textColor: "{colors.title}"
    width: 48px
  tab-active:
    textColor: "{colors.title}"
    typography: "{typography.short}"
```

Os componentes base foram desenhados e testados (teclado incluído) no passo 2.5.

- **Abas:** padrão ARIA (setas, Home, End). A ativa fica em ouro velho, com filete de brasa embaixo.
- **Cabeçalho de seção:**
  - A área de recolher (seta, título, contagem) e o **"+"** ficam **separados por uma divisória**, e o "+" tem bloco próprio de 48 px.
  - Foi a lição do Roll20: lá, um clique de "expandir" virou "adicionar".
- **Linha de lista:** compacta. Clicar expande a descrição. O lápis é um botão à parte e abre o editor inline.
- **Editor inline:**
  - Um por vez. Valida no campo e leva o foco ao primeiro erro. Esc cancela e devolve o foco.
  - **Criar é rascunho** até salvar ("só entra na ficha ao salvar"), e cancelar não deixa nada para trás.
- **Remover:** confirmação na própria linha, citando o nome, com o foco no botão. Nunca `confirm()` do navegador.
  - Exceção: o que é etiqueta (defesas, proficiências, idiomas, sentidos e condições) sai no clique do ×, sem
    confirmação, e é salvo na hora. O foco vai para o controle que acrescenta no mesmo grupo.
- **Número editável:** botões −/+ que desabilitam no limite. Clicar no número vira campo: Enter confirma, Esc cancela,
  e um valor fora da faixa mostra erro.
- **Proficiência:** um botão circular que alterna sem proficiência → proficiente → especialista (anel duplo).
- **Valor editado à mão:** número em {colors.override} com ícone de lápis e o calculado no título e no texto para leitor de tela.
  - O ajuste fica no **modal avançado**: o cálculo parcela a parcela e o interruptor "Usar um valor meu".
  - Desligar o interruptor volta ao calculado.
- **Modal:** `<dialog>` nativo (foco preso, Esc fecha, foco volta a quem abriu). Para o que é raro ou complexo, nunca para edição simples.
- **Usos e espaços:** octógonos de brasa (disponível) ou vazios (gasto). Cada clique gasta ou recupera **um** uso;
  contador "3/4"; o descanso recupera.
- **PV:** barra com estado escrito e ícone (Saudável, Ferido, Crítico); os temporários são um trecho azul na ponta.
- **Carga:** barra com estado escrito e ícone, em três faixas:
  - "Dentro da capacidade" (abaixo de 80%), em {colors.load-ok};
  - "Perto do limite" (de 80% até a capacidade), em {colors.load-near};
  - "Acima da capacidade", em {colors.load-over}; o texto desse estado usa {colors.damage}, que tem mais contraste.
- **Salvamento:** Pendente → Salvando → Salvo em `role="status"`. O erro traz "Tentar de novo".
  - **Conflito** (a ficha foi salva em outra aba): ícone de alerta, a frase e os botões "Usar a outra versão" e
    "Manter a minha". Com um editor alterado, o primeiro avisa que a edição será descartada. Nada é gravado por cima
    antes da escolha.
  - Recarregar ou fechar a aba só pede confirmação (a janela do próprio navegador) quando algo se perderia.
- **Carregando:** esqueleto. As ações da seção ficam desabilitadas enquanto isso.
- **Ícones:** Lucide, traço uniforme, 16 px. Nada de emoji.

Amostras de referência (fora do git, em `local/direcoes/`): `escolhida.html`, `tipografia.html`, `paleta.html`,
`componentes.html` e `tokens.css`. As três direções originais (A · Forja Sombria, B · Códice Rubro, C · Salão de Pedra)
estão guardadas em `local/direcoes/arquivo/` para revisitar.

## Do's and Don'ts

- **Do** manter os dados limpos: o clima fica nas molduras e nos títulos, nunca dentro de um número ou de uma descrição.
- **Do** guardar a brasa para a ação. A escassez dela é o que faz o botão principal se destacar.
- **Do** mostrar o valor calculado sempre que um valor for editado à mão.
- **Do** separar o alvo de adicionar do alvo de expandir em toda seção.
- **Don't** usar a Grenze Gotisch em caixa alta, abaixo de 19 px ou em texto corrido.
- **Don't** usar a brasa como texto pequeno.
- **Don't** comunicar estado só por cor.
- **Don't** reproduzir o dragão, os ornamentos, os ícones ou a composição do Roll20, de D&D Beyond ou de Baldur's Gate 3:
  deles vêm princípios, não peças visuais.
- **Don't** cair no visual genérico de IA:
  - gradiente roxo;
  - cards idênticos com sombra suave;
  - vidro fosco sem motivo;
  - ícone brilhando;
  - números decorativos (01 / 02 / 03) sem sequência real.
- **Don't** abrir modal para edição simples, nem usar `alert`/`confirm` do navegador.
