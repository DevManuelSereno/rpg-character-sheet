# D&D Character Creator
## Documento 3 — Direção visual, UI/UX e referência do Roll20 D&D 2024

**Projeto:** D&D Character Creator / Sheet Maker  
**Escopo deste documento:** experiência visual e funcional da ficha de personagem  
**Referência principal:** D&D 5th Edition Character Sheet — Roll20 (2024)  
**Implementação:** independente, utilizando React, Next.js e TypeScript

---

# 1. Objetivo

Este documento estabelece como desenvolver a interface e a experiência de utilização do D&D Character Creator, utilizando a ficha de D&D 2024 do Roll20 como principal referência de UI/UX.

A intenção não é reproduzir o código-fonte, os componentes internos ou os materiais proprietários do Roll20. O objetivo é estudar a solução que eles construíram, identificar os padrões que tornam a ficha agradável e eficiente e implementar uma experiência própria.

O projeto deverá aproveitar principalmente:

- Organização das informações.
- Hierarquia visual.
- Navegação entre seções.
- Distribuição dos atributos e informações de combate.
- Comportamento dos campos editáveis.
- Organização de ações, magias e equipamentos.
- Automatizações e interações.
- Padrões de feedback visual.
- Experiência em diferentes tamanhos de tela.

O resultado esperado é uma ficha digital que seja visualmente refinada, funcional e fácil de utilizar durante uma sessão de RPG.

## 1.1. Princípios de desenvolvimento

A interface deverá seguir cinco princípios:

1. **Clareza:** informações importantes devem ser identificadas rapidamente.
2. **Hierarquia:** atributos, recursos e informações secundárias não devem competir pela mesma atenção.
3. **Consistência:** componentes semelhantes devem apresentar comportamentos semelhantes.
4. **Eficiência:** operações frequentes devem exigir poucos cliques.
5. **Personalização:** o jogador deve poder ajustar informações e valores quando necessário.

A interface não deve ser uma reprodução literal de uma ficha de papel. Ela deve aproveitar as possibilidades de uma aplicação digital.

---

# 2. Referência principal: Roll20 D&D 2024

A ficha de 2024 do Roll20 será a principal referência de experiência.

Ela apresenta uma organização mais moderna do que a ficha tradicional de D&D 5e de 2014, com informações distribuídas em áreas específicas e uma divisão clara entre funcionalidades de combate, consulta e gerenciamento do personagem.

## 2.1. Estrutura geral

A experiência pode ser analisada em quatro grandes regiões:

- Cabeçalho e informações gerais do personagem.
- Coluna lateral de perícias e proficiências.
- Área central de conteúdo e interação.
- Coluna lateral de defesas, sentidos e outras informações.

A área central concentra diferentes abas, permitindo alternar entre os principais contextos de utilização sem precisar percorrer uma página excessivamente longa.

Essa organização é uma das características mais interessantes da referência.

## 2.2. Cabeçalho e navegação

O Roll20 apresenta uma barra superior com identificação do personagem e opções de navegação.

Entre as áreas documentadas estão:

- Character Sheet.
- Bio & Info.
- Advanced Tools.

A aba Character Sheet concentra a ficha propriamente dita. Bio & Info guarda informações narrativas e descritivas. Advanced Tools oferece recursos específicos da plataforma Roll20, como macros.

**Aplicação no nosso projeto:**

Podemos utilizar uma estrutura semelhante, mas sem reproduzir funcionalidades que não fazem parte do escopo.

Sugestão:

- **Ficha:** área principal de utilização do personagem.
- **História e perfil:** aparência, personalidade, história e informações narrativas.
- **Configurações:** preferências da ficha, edição de regras e personalizações.

A navegação deverá deixar evidente qual área está selecionada.

## 2.3. Cabeçalho de atributos e recursos

A área superior da ficha reúne informações que precisam estar acessíveis frequentemente.

Elementos de referência:

- Nome e identificação do personagem.
- Nível e classe.
- Pontos de vida.
- Classe de Armadura.
- Deslocamento.
- Iniciativa.
- Atributos principais.
- Modificadores de atributos.
- Bônus de proficiência.

**Diretriz para nossa interface:**

As informações de combate e os atributos fundamentais devem ser facilmente identificáveis, mesmo quando o usuário estiver consultando outras áreas da ficha.

Os pontos de vida, por exemplo, merecem uma apresentação visual mais destacada do que informações narrativas secundárias.

Não é necessário manter todos os campos no cabeçalho em telas pequenas. Nesse caso, devemos priorizar os dados mais importantes e reorganizar os demais.

---

# 3. Mapeamento funcional da ficha do Roll20

Esta seção transforma as principais áreas da referência em requisitos para nossa aplicação.

## 3.1. Combat — Combate

A aba Combat é uma das partes mais importantes da ficha de 2024.

Ela concentra informações e ações utilizadas durante encontros e situações de combate.

Na referência, há uma organização por categorias, incluindo:

- Attacks.
- Effects.
- Actions.
- Bonus Actions.
- Reactions.
- Free Actions.

Também existem filtros que permitem limitar o conteúdo exibido.

### O que implementar

**A. Ataques**

Cada ataque deverá apresentar informações como:

- Nome da arma ou habilidade.
- Bônus de ataque.
- Dano.
- Tipo de dano.
- Alcance.
- Propriedades relevantes.
- Botão de rolagem.

Quando possível, os valores deverão ser derivados dos atributos, proficiências e propriedades do equipamento.

**B. Efeitos**

Efeitos representam modificadores que podem ser ativados ou desativados.

Exemplos:

- Bless.
- Guidance.
- Sneak Attack.
- Shield.
- Outros efeitos personalizados.

A ideia é permitir que o jogador indique quando determinado efeito está ativo, evitando precisar alterar manualmente todos os valores da ficha.

No MVP, a ativação pode funcionar como um controle visual e afetar apenas os cálculos explicitamente implementados. Não precisamos desenvolver um sistema complexo de efeitos universais.

**C. Ações**

Separar as opções de combate conforme sua economia de ações:

- Ação.
- Ação bônus.
- Reação.
- Ação livre.

Cada item deverá apresentar sua descrição, requisitos e recursos associados, quando aplicável.

**D. Recursos**

Habilidades com usos limitados poderão apresentar indicadores de utilização.

Exemplos:

- Quantidade de usos restantes.
- Recuperação em descanso curto.
- Recuperação em descanso longo.
- Recursos personalizados.

Os indicadores deverão permitir registrar rapidamente o consumo e a recuperação desses recursos.

### Diretriz de UX

A aba Combat deverá funcionar como um painel de utilização durante uma sessão.

O jogador não deve precisar procurar uma habilidade em diferentes partes da ficha para utilizá-la.

---

## 3.2. Spells — Magias

A aba Spells reúne as magias disponíveis para o personagem.

A referência do Roll20 organiza as informações de conjuração e permite consultar as magias de maneira independente da área de combate.

### O que implementar

- Lista de magias conhecidas ou preparadas.
- Separação por nível de magia.
- Nome e descrição.
- Tempo de conjuração.
- Alcance.
- Duração.
- Componentes.
- Concentração.
- Ritual.
- Tipo de salvaguarda ou ataque, quando aplicável.
- Espaços de magia disponíveis.
- Indicação de magia preparada.
- Informações sobre a origem da magia.

### Interações

- Expandir e recolher detalhes.
- Marcar magias como preparadas.
- Registrar utilização de espaços de magia.
- Recuperar recursos.
- Consultar a descrição completa.
- Acessar uma magia diretamente pela área de combate, quando pertinente.

### Diretriz de UX

Não exibir todas as descrições completas simultaneamente.

A listagem deverá ser compacta, permitindo expandir apenas as magias que o jogador deseja consultar.

Isso reduz a quantidade de informação visual apresentada e melhora a navegação.

---

## 3.3. Inventory — Inventário

A aba Inventory concentra equipamentos e itens carregados pelo personagem.

### O que implementar

- Armas.
- Armaduras.
- Escudos.
- Equipamentos.
- Itens consumíveis.
- Itens mágicos.
- Quantidade.
- Peso.
- Valor.
- Equipado ou não equipado.
- Propriedades e descrições.

### Interações

- Adicionar e remover itens.
- Editar quantidades.
- Equipar e desequipar equipamentos.
- Expandir detalhes.
- Organizar itens.
- Registrar peso e quantidade.
- Identificar itens que influenciam atributos derivados.

### Diretriz de UX

O inventário deve ser organizado e compacto.

Itens semelhantes devem apresentar uma estrutura visual consistente. Informações adicionais podem aparecer em uma área expansível, evitando transformar a aba em uma tabela excessivamente carregada.

A possibilidade de arrastar e soltar itens é uma referência interessante do Roll20, mas não é requisito para a primeira versão.

---

## 3.4. Features & Traits — Características e traços

Essa área funciona como uma biblioteca pessoal das características que o personagem possui.

Ela permite consultar habilidades provenientes de classes, espécies, antecedentes e outras fontes.

### O que implementar

- Características de classe.
- Características de subclasse.
- Características de espécie.
- Talentos.
- Habilidades especiais.
- Traços e características personalizadas.
- Descrições e regras associadas.
- Origem da característica.

### Diretriz de UX

Cada característica deverá ser apresentada em um componente expansível.

A visualização inicial deve apresentar o nome e informações essenciais. A descrição completa deverá aparecer quando o usuário expandir o item.

Quando uma característica também representar uma ação utilizável, ela poderá ter um acesso correspondente na aba Combat.

---

## 3.5. Notes — Anotações

A área de anotações permite registrar informações relacionadas à campanha e à situação atual do personagem.

A referência do Roll20 permite organizar notas em categorias.

### O que implementar

- Anotações livres.
- Missões.
- Aliados.
- Inimigos.
- Organizações.
- Objetivos.
- Categorias personalizadas.

O jogador deverá conseguir criar, editar, excluir e organizar suas anotações.

---

## 3.6. About — Informações do personagem

Essa área será dedicada à identidade narrativa do personagem.

### O que implementar

- Aparência.
- Personalidade.
- Ideais.
- Vínculos.
- Defeitos.
- História.
- Antecedentes.
- Informações adicionais.

O conteúdo deverá ser editável livremente.

A apresentação pode ser mais editorial e menos funcional do que as demais áreas da ficha, valorizando a leitura e a identidade do personagem.

---

# 4. Elementos visuais e padrões de interface

A referência do Roll20 deve ser analisada não apenas pelas funcionalidades, mas também pela maneira como apresenta as informações.

Esta seção define o que precisamos estudar e desenvolver.

## 4.1. Hierarquia visual

Precisamos identificar quais informações devem chamar mais atenção.

Uma possível hierarquia para nosso projeto:

**Nível 1 — Informações críticas**

- Pontos de vida.
- Classe de Armadura.
- Atributos.
- Iniciativa.
- Nível.
- Recursos de combate.

**Nível 2 — Informações operacionais**

- Ataques.
- Magias.
- Perícias.
- Salvaguardas.
- Equipamentos.
- Características.

**Nível 3 — Informações complementares**

- Descrições.
- História.
- Anotações.
- Detalhes de itens.
- Informações secundárias.

A hierarquia deverá ser consistente em toda a aplicação.

## 4.2. Cards e painéis

Utilizar cards e painéis para agrupar informações relacionadas.

Exemplos:

- Card de atributo.
- Card de pontos de vida.
- Card de ataque.
- Card de magia.
- Card de característica.
- Painel de recursos.

Os componentes não devem ter aparência excessivamente genérica.

É importante desenvolver uma linguagem visual própria, com variações de densidade e destaque conforme a importância da informação.

## 4.3. Tipografia

A tipografia deve combinar legibilidade com uma identidade visual apropriada ao universo de fantasia medieval.

Recomendações:

- Fonte altamente legível para dados, formulários e descrições.
- Fonte de personalidade para títulos e elementos de destaque.
- Hierarquia consistente de tamanhos e pesos.
- Boa legibilidade em números e modificadores.
- Evitar fontes decorativas em textos extensos.

A tipografia não deve prejudicar a leitura rápida durante uma sessão.

## 4.4. Cores

A paleta deverá ser desenvolvida independentemente.

Uma direção possível é utilizar:

- Fundo neutro e pouco saturado.
- Superfícies com contraste moderado.
- Cor de destaque para ações principais.
- Cores semânticas para estados e alertas.
- Cores específicas para recursos importantes, quando necessário.

Não precisamos reproduzir a paleta do Roll20.

Também devemos evitar depender exclusivamente de cores para comunicar estados. Indicadores, ícones e textos devem complementar a informação.

## 4.5. Ícones

Utilizar ícones para facilitar o reconhecimento de ações e categorias.

Exemplos:

- Espada para ataques.
- Escudo para defesa.
- Livro para magias.
- Mochila para inventário.
- Coração para pontos de vida.
- Relâmpago para recursos e efeitos.

Os ícones deverão ser consistentes em estilo, espessura e proporção.

Preferir uma biblioteca de ícones vetoriais, como Lucide, em vez de misturar emojis e diferentes estilos de ilustração.

## 4.6. Estados visuais

Cada componente interativo deverá possuir estados visuais bem definidos:

- Normal.
- Hover.
- Focado.
- Selecionado.
- Desabilitado.
- Expandido.
- Carregando.
- Erro.
- Sucesso.

Exemplo: ao ativar um efeito, o usuário deverá perceber imediatamente que ele está ativo.

---

# 5. Comportamentos e interações

A experiência da ficha depende tanto da apresentação visual quanto do comportamento dos componentes.

## 5.1. Edição inline

Sempre que possível, permitir editar valores diretamente na ficha.

Exemplos:

- Nome do personagem.
- Pontos de vida atuais.
- Quantidade de itens.
- Descrições.
- Recursos.
- Campos de identificação.

Isso evita abrir formulários separados para alterações simples.

## 5.2. Componentes expansíveis

Utilizar accordions ou componentes equivalentes para informações extensas.

Exemplos:

- Descrição de uma magia.
- Características de classe.
- Propriedades de equipamentos.
- Detalhes de ataques.

A ficha deve apresentar inicialmente apenas o conteúdo necessário para a navegação.

## 5.3. Modais e popovers

Utilizar modais para operações que exigem mais contexto.

Exemplos:

- Adicionar uma nova magia.
- Criar um equipamento personalizado.
- Editar uma característica.
- Configurar preferências.
- Consultar informações extensas.

Popovers podem ser utilizados para explicações rápidas e controles secundários.

Não utilizar modal para toda interação: isso tornaria o fluxo excessivamente fragmentado.

## 5.4. Rolagens de dados

As rolagens são uma das interações mais importantes da ficha.

A aplicação deverá permitir rolar:

- Testes de atributo.
- Perícias.
- Salvaguardas.
- Ataques.
- Danos.
- Rolagens de iniciativa.
- Testes personalizados.

A interface deverá apresentar o resultado de maneira clara, incluindo os dados utilizados e os modificadores aplicados.

A implementação das fórmulas deverá permanecer separada dos componentes visuais.

## 5.5. Feedback e autosave

A ficha deverá salvar alterações automaticamente.

O usuário precisa saber quando os dados estão sendo salvos e quando a operação terminou.

Estados sugeridos:

- Salvando...
- Salvo.
- Não foi possível salvar.
- Alterações pendentes.

O autosave deverá utilizar debounce e tratamento de falhas.

Também será necessário preservar alterações ainda não sincronizadas caso ocorra uma falha de conexão.

---

# 6. Responsividade e experiência em diferentes dispositivos

A interface deverá funcionar em desktop, notebook, tablet e celular.

Entretanto, não devemos simplesmente reduzir a versão desktop até ela caber em uma tela menor.

Cada tamanho de tela exige uma organização apropriada.

## 6.1. Desktop

Será a experiência principal de desenvolvimento e utilização.

Recomendações:

- Aproveitar a largura disponível.
- Manter informações críticas visíveis.
- Utilizar colunas quando houver espaço.
- Manter navegação acessível.
- Evitar excesso de rolagem vertical.
- Utilizar painéis expansíveis para detalhes.

## 6.2. Tablet

A organização em colunas poderá ser simplificada.

Recomendações:

- Reduzir a quantidade de colunas.
- Priorizar informações essenciais.
- Manter as abas de navegação.
- Evitar componentes excessivamente pequenos.
- Preservar espaçamento confortável para toque.

## 6.3. Mobile

O celular deverá apresentar uma experiência própria.

Recomendações:

- Navegação simplificada.
- Conteúdo em uma coluna.
- Acesso rápido a pontos de vida, CA e recursos.
- Componentes com áreas de toque adequadas.
- Listas compactas.
- Informações secundárias em áreas expansíveis.

A ficha precisa continuar utilizável durante uma sessão, mesmo em uma tela pequena.

---

# 7. Como desenvolver a interface

## 7.1. Stack visual

A implementação utilizará a stack principal já definida para o projeto:

- Next.js.
- React.
- TypeScript.
- Tailwind CSS.
- Shadcn/UI.

Ferramentas complementares:

- Lucide Icons para ícones.
- CSS Variables para tokens visuais.
- Zod para validação de formulários.
- Storybook, opcionalmente, para documentação e desenvolvimento isolado de componentes.
- Playwright, posteriormente, para testes de fluxos de interface.

Não é necessário adicionar bibliotecas de estado global apenas para construir a interface.

## 7.2. Arquitetura dos componentes

A interface deverá utilizar componentes reutilizáveis quando houver necessidade real de consistência.

Estrutura sugerida:

```text
src/
├── modules/
│   └── characters/
│       ├── components/
│       │   ├── sheet/
│       │   │   ├── sheet-layout.tsx
│       │   │   ├── sheet-header.tsx
│       │   │   ├── sheet-navigation.tsx
│       │   │   └── sheet-sidebar.tsx
│       │   ├── attributes/
│       │   ├── combat/
│       │   ├── spells/
│       │   ├── inventory/
│       │   ├── features/
│       │   ├── notes/
│       │   └── about/
│       ├── hooks/
│       └── calculations/
├── components/
│   └── ui/
└── styles/
    └── globals.css
```

A estrutura é uma referência inicial, não uma obrigação de criar todos os diretórios antecipadamente.

A organização deverá evoluir conforme os componentes forem implementados.

## 7.3. Design tokens

Antes de desenvolver a ficha completa, definir um conjunto de variáveis visuais.

Exemplos:

```css
:root {
  --sheet-background: ...;
  --sheet-surface: ...;
  --sheet-surface-muted: ...;
  --sheet-border: ...;

  --sheet-text-primary: ...;
  --sheet-text-secondary: ...;

  --sheet-accent: ...;
  --sheet-success: ...;
  --sheet-warning: ...;
  --sheet-danger: ...;

  --sheet-radius-sm: ...;
  --sheet-radius-md: ...;
  --sheet-radius-lg: ...;
}
```

Os valores serão definidos após a análise visual das referências e a criação da identidade própria.

Isso permitirá alterar a aparência geral da aplicação sem precisar modificar individualmente todos os componentes.

## 7.4. Separação entre UI e lógica

A camada visual não deverá conter cálculos complexos de D&D.

Por exemplo:

- O componente de atributo apresenta o valor.
- O módulo de cálculos determina o modificador.
- O componente de ataque apresenta os resultados.
- O módulo de cálculos determina os bônus e danos.

Essa separação facilita a manutenção e evita inconsistências entre diferentes áreas da ficha.

---

# 8. Processo de análise da referência Roll20

Antes de implementar a interface, será necessário realizar uma análise prática da ficha.

A documentação ajuda a compreender os recursos, mas não substitui a observação direta da experiência de utilização.

## 8.1. Materiais necessários

- Acesso à ficha D&D 2024 do Roll20.
- Screenshots das principais abas.
- Screenshots em diferentes tamanhos de tela.
- Exemplos de personagens preenchidos.
- Registro de interações relevantes.
- Lista de comportamentos que desejamos reproduzir conceitualmente.

**Importante:** screenshots fornecidos pelo usuário serão especialmente úteis para analisar detalhes visuais que não são suficientemente descritos na documentação.

## 8.2. O que observar

Para cada área da ficha, analisar:

1. Organização dos elementos.
2. Hierarquia visual.
3. Dimensões e espaçamentos.
4. Tipografia.
5. Cores e contrastes.
6. Comportamento dos campos.
7. Interações disponíveis.
8. Feedback visual.
9. Quantidade de informações exibidas.
10. Comportamento em telas menores.

## 8.3. Matriz de análise

Cada recurso identificado deverá ser classificado em três categorias:

| Categoria | Significado |
|---|---|
| Adotar | O comportamento atende diretamente ao nosso objetivo |
| Adaptar | A ideia é interessante, mas precisa de ajustes |
| Não implementar | Recurso desnecessário para nosso projeto |

Exemplo:

| Recurso do Roll20 | Decisão |
|---|---|
| Organização por abas | Adotar |
| Atributos no cabeçalho | Adotar e adaptar |
| Cards expansíveis | Adotar |
| Filtros de combate | Adotar |
| Drag-and-drop do compêndio | Deixar para expansão |
| Macros específicas do VTT | Não implementar |
| Compartilhamento de ficha com grupo | Não implementar inicialmente |

---

# 9. Identidade visual própria e propriedade intelectual

O Roll20 será uma referência de UX, não um material a ser reproduzido literalmente.

Podemos estudar e implementar padrões genéricos de interface, como:

- Abas.
- Cards.
- Painéis.
- Listas.
- Formulários.
- Indicadores de recursos.
- Filtros.
- Rolagens.
- Campos editáveis.
- Organização de informações.

Entretanto, a implementação deverá possuir identidade própria.

Não utilizar diretamente:

- Código-fonte do Roll20.
- Imagens e ilustrações proprietárias.
- Ícones proprietários.
- Textos e descrições proprietárias.
- Elementos gráficos extraídos da plataforma.
- Reprodução literal de telas e composição visual.
- Marca, logotipo ou identidade comercial do Roll20.

A inspiração deverá se concentrar nos princípios de organização, interação e usabilidade.

Também será necessário respeitar as licenças dos conteúdos de D&D que eventualmente forem incorporados ao projeto. A liberdade para implementar uma interface semelhante em funcionalidade não significa liberdade irrestrita para redistribuir conteúdo de livros.

---

# 10. Etapas de execução

A construção da interface deverá acontecer progressivamente.

## Fase 1 — Análise e documentação

Objetivo: compreender a referência antes de implementar.

Atividades:

- Acessar a ficha do Roll20.
- Capturar screenshots das principais áreas.
- Registrar interações.
- Identificar componentes.
- Criar matriz de funcionalidades.
- Separar o que será adotado, adaptado ou descartado.

**Entrega:** documento de análise visual e funcional.

## Fase 2 — Direção visual

Objetivo: definir a identidade própria da aplicação.

Atividades:

- Escolher direção estética.
- Definir paleta de cores.
- Definir tipografia.
- Definir espaçamentos.
- Definir bordas e superfícies.
- Definir tokens visuais.
- Definir padrões de cards, botões e formulários.

**Entrega:** guia visual inicial.

## Fase 3 — Wireframes

Objetivo: definir a distribuição dos elementos antes de trabalhar nos detalhes visuais.

Desenvolver wireframes para:

- Estrutura geral da ficha.
- Cabeçalho.
- Área de atributos.
- Combate.
- Magias.
- Inventário.
- Características.
- Anotações.
- Perfil do personagem.

Também criar versões simplificadas para tablet e mobile.

**Entrega:** wireframes navegáveis ou documentados.

## Fase 4 — Protótipo de alta fidelidade

Objetivo: validar a aparência real da interface.

Implementar um protótipo com:

- Identidade visual.
- Componentes principais.
- Navegação entre abas.
- Cards.
- Campos editáveis.
- Estados visuais.
- Responsividade.

Inicialmente, os dados poderão ser estáticos.

**Entrega:** protótipo visual funcional.

## Fase 5 — Implementação da ficha

Objetivo: integrar o protótipo ao projeto principal.

Atividades:

- Transformar componentes do protótipo em componentes React.
- Integrar os dados do personagem.
- Integrar os cálculos.
- Implementar edição.
- Implementar autosave.
- Integrar rolagens.
- Implementar estados de carregamento e erro.

**Entrega:** ficha funcional integrada ao sistema.

## Fase 6 — Testes e refinamento

Objetivo: verificar se a interface realmente funciona bem.

Testar:

- Diferentes classes.
- Personagens de níveis diferentes.
- Personagens com muitas magias.
- Personagens com inventário extenso.
- Campos vazios.
- Características personalizadas.
- Valores sobrescritos.
- Diferentes resoluções.
- Navegação por teclado.
- Estados de salvamento.

**Entrega:** interface refinada e pronta para utilização.

---

# 11. Critérios de aceitação

A interface poderá ser considerada satisfatória quando:

- [ ] A ficha apresentar uma identidade visual consistente.
- [ ] As informações estiverem organizadas de maneira intuitiva.
- [ ] A navegação entre as áreas for simples.
- [ ] Atributos e recursos importantes forem facilmente identificáveis.
- [ ] Cards e listas apresentarem hierarquia visual clara.
- [ ] Informações extensas puderem ser expandidas e recolhidas.
- [ ] Os campos editáveis apresentarem feedback adequado.
- [ ] Os estados de salvamento forem perceptíveis.
- [ ] A interface funcionar em desktop, tablet e mobile.
- [ ] Os componentes apresentarem comportamento consistente.
- [ ] A ficha continuar legível com personagens complexos.
- [ ] A interface não depender de materiais proprietários do Roll20.

---

# 12. Escopo recomendado para o primeiro protótipo

Não recomendo começar implementando todas as abas simultaneamente.

O primeiro protótipo deverá concentrar-se em três áreas:

**1. Cabeçalho e atributos**

- Identificação.
- Nível.
- Classe.
- Pontos de vida.
- Classe de Armadura.
- Atributos.
- Modificadores.
- Proficiência.

**2. Área de combate**

- Ataques.
- Ações.
- Ações bônus.
- Reações.
- Efeitos.
- Recursos.

**3. Navegação e estrutura geral**

- Abas.
- Sidebar.
- Cards.
- Componentes expansíveis.
- Responsividade.

Essas três áreas são suficientes para validar a direção visual, a densidade de informações e os principais padrões de interação.

Depois da validação, podemos estender o mesmo sistema visual para magias, inventário, características e informações narrativas.

---

# 13. Resultado esperado

Ao final desse processo, o D&D Character Creator deverá possuir uma interface própria, inspirada na organização e na experiência de utilização da ficha D&D 2024 do Roll20.

O objetivo é combinar:

- A organização funcional de uma ficha digital moderna.
- A facilidade de consulta durante uma sessão.
- A flexibilidade de edição de uma aplicação web.
- A automatização de cálculos.
- Uma identidade visual própria.
- Uma experiência responsiva.

A referência do Roll20 deverá orientar as decisões de UX, mas não limitar a evolução do produto.

**Princípio final:** não queremos construir uma cópia da ficha do Roll20. Queremos entender por que ela funciona bem e utilizar esse conhecimento para construir uma ficha que funcione ainda melhor para os objetivos do nosso projeto.

---

# 14. Referências e documentação

As seguintes fontes deverão ser utilizadas durante a análise e implementação.

### Documentação oficial do Roll20

- [D&D Fifth Edition Character Sheet — visão geral](https://app.roll20.net/compendium/dnd5e/00%20Start%20Here%3AHelp-%20DnD%20Fifth%20Edition%20Character%20Sheet)
- [Toolbar e navegação](https://app.roll20.net/compendium/dnd5e/00%20Start%20Here%3AHelp-%20DnD%20Fifth%20Edition%20Character%20Sheet-%20Toolbar)
- [Header — cabeçalho e atributos](https://roll20.net/compendium/dnd5e/00%20Start%20Here%3AHelp-%20DnD%20Fifth%20Edition%20Character%20Sheet-%20Header)
- [Combat Tab — combate](https://roll20.net/compendium/dnd5e/00%20Start%20Here%3AHelp-%20DnD%20Fifth%20Edition%20Character%20Sheet-%20Combat%20Tab)
- [Notes and About Tabs](https://roll20.net/compendium/dnd5e/00%20Start%20Here%3AHelp-%20DnD%20Fifth%20Edition%20Character%20Sheet-%20Notes%20and%20About%20Tabs)

### Referência complementar

- [Roll20 Wiki — D&D 2024](https://wiki.roll20.net/D%26D_2024)

A wiki é comunitária e pode conter observações, limitações conhecidas e informações que não aparecem na documentação oficial. Deve ser utilizada como fonte complementar, não como especificação definitiva.

### Termos e propriedade intelectual

- [Roll20 — Terms of Service and Privacy Policy](https://help.roll20.net/hc/en-us/articles/360037770793-Terms-of-Service-and-Privacy-Policy)

### Ferramentas de implementação

- [Next.js](https://nextjs.org/docs)
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Shadcn/UI](https://ui.shadcn.com/)
- [Lucide Icons](https://lucide.dev/)
- [Playwright](https://playwright.dev/docs/intro)
- [Storybook](https://storybook.js.org/docs)
