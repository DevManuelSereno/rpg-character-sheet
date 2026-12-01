# D&D Character Creator
## Planejamento técnico e funcional — Projeto principal

**Versão:** 1.0  
**Escopo:** Criador e gerenciador pessoal de fichas de D&D 5e.

---

## 1. Visão geral

O D&D Character Creator é uma aplicação web pessoal destinada à criação, preenchimento, edição e gerenciamento de fichas de personagens jogadores de Dungeons & Dragons 5ª edição.

O objetivo principal é substituir a experiência de preenchimento de PDFs editáveis por uma interface moderna, agradável, intuitiva e responsiva.

A aplicação deve permitir que o usuário crie personagens, registre suas informações, acompanhe seus atributos e características e mantenha suas fichas organizadas.

O projeto prioriza a experiência de uso, a simplicidade de manutenção e uma arquitetura que não introduza complexidade desnecessária.

### Objetivos principais

- Criar fichas de personagens de maneira intuitiva.
- Facilitar a edição e manutenção das fichas.
- Automatizar cálculos recorrentes.
- Organizar informações em seções bem definidas.
- Permitir salvar e recuperar personagens.
- Funcionar em diferentes dispositivos por meio de uma interface web.
- Suportar conteúdos das regras de 2014 e 2024.

### Fora do escopo

A primeira versão não terá:

- Gerenciamento de NPCs.
- Integração com 5eTools.
- Importação de compêndios externos.
- Inteligência artificial.
- RAG.
- Engine completa de regras.
- Progressão avançada e validação automática de todas as combinações de regras.
- Funcionalidades de campanha ou gerenciamento de mesas.

Essas possibilidades não devem influenciar a implementação inicial.

---

## 2. Funcionalidades

### 2.1. Dashboard

A tela inicial deve apresentar os personagens cadastrados pelo usuário.

Funcionalidades:

- Listar personagens.
- Criar novo personagem.
- Editar personagem existente.
- Duplicar personagem.
- Excluir personagem.
- Pesquisar personagens.
- Aplicar filtros básicos.
- Exibir informações resumidas, como nome, nível, classe e espécie.

### 2.2. Criação e edição de personagens

A ficha deve ser dividida em seções para facilitar o preenchimento.

Seções previstas:

**Identificação**
- Nome.
- Classe.
- Nível.
- Espécie.
- Antecedente.
- Tendência.
- Nome do jogador.
- Histórico e informações narrativas.

**Atributos**
- Força.
- Destreza.
- Constituição.
- Inteligência.
- Sabedoria.
- Carisma.
- Modificadores calculados automaticamente.

**Combate**
- Classe de Armadura.
- Pontos de Vida.
- Pontos de Vida temporários.
- Iniciativa.
- Deslocamento.
- Dados de vida.
- Salvaguardas contra a morte.

**Perícias e proficiências**
- Perícias.
- Salvaguardas.
- Bônus de proficiência.
- Idiomas.
- Ferramentas e outras proficiências.

**Ataques**
- Nome do ataque.
- Bônus de ataque.
- Dano.
- Tipo de dano.
- Alcance.
- Propriedades e observações.

**Características**
- Características de classe.
- Características de espécie.
- Talentos.
- Outras habilidades.
- Recursos e cargas.

**Magias**
- Atributo de conjuração.
- CD para resistência.
- Bônus de ataque mágico.
- Truques.
- Magias conhecidas ou preparadas.
- Espaços de magia.
- Observações.

**Inventário**
- Equipamentos.
- Armas.
- Armaduras.
- Itens.
- Moedas.
- Carga e observações.

**Personalidade**
- Traços de personalidade.
- Ideais.
- Vínculos.
- Defeitos.
- Aparência.
- História.

A organização visual definitiva poderá ser refinada durante o desenvolvimento.

### 2.3. Cálculos automáticos

A aplicação deve automatizar cálculos recorrentes, reduzindo a necessidade de preencher manualmente valores derivados.

Cálculos iniciais:

- Modificadores de atributos.
- Bônus de proficiência.
- Bônus de perícias.
- Bônus de salvaguardas.
- Iniciativa.
- Classe de Armadura, quando possível.
- Bônus de ataque.
- Cálculos básicos de conjuração.

Os cálculos devem considerar os dados configurados pelo usuário.

**Exceções e personalizações:** o usuário deve conseguir sobrescrever valores calculados quando necessário. A aplicação não deve impedir modificações manuais por causa de regras convencionais.

Os valores derivados não devem ser tratados como dados independentes quando puderem ser calculados a partir das informações da ficha.

### 2.4. Regras de 2014 e 2024

A aplicação deve suportar conteúdos das duas versões das regras.

Um mesmo personagem poderá combinar conteúdos de edições diferentes.

Exemplo:
- Classe baseada nas regras de 2014.
- Espécie baseada nas regras de 2024.
- Característica personalizada.
- Magias provenientes de diferentes fontes.

A primeira versão não terá um sistema rígido de compatibilidade ou balanceamento.

Quando relevante, os conteúdos devem registrar sua edição ou origem, permitindo que o usuário saiba de onde vieram.

### 2.5. Salvamento

A aplicação deve implementar salvamento automático.

Requisitos:

- Autosave com debounce.
- Indicador visual de estado: salvando, salvo ou erro.
- Recuperação dos dados após atualizar a página.
- Tratamento de falhas de conexão.
- Evitar sobrescrever alterações recentes por operações antigas.

### 2.6. Exportação

A exportação para PDF e a impressão são funcionalidades desejáveis.

Podem ser implementadas após a conclusão das funcionalidades essenciais.

---

## 3. Stack tecnológica

A stack definida para o projeto é:

| Tecnologia | Responsabilidade |
|---|---|
| Next.js | Framework da aplicação |
| React | Interface |
| TypeScript | Tipagem e lógica |
| Tailwind CSS | Estilização |
| Shadcn/UI | Componentes de interface |
| SQLite | Banco de dados |
| Zod | Validação |
| Vercel ou hospedagem própria | Possibilidade de deploy |

### Justificativas

**Next.js + React**

Permitem construir a aplicação web com uma estrutura consolidada, componentes reutilizáveis e possibilidade de evolução.

**TypeScript**

Será utilizado em toda a aplicação para tipar personagens, estruturas da ficha, cálculos e serviços.

**Tailwind CSS + Shadcn/UI**

Oferecem uma base eficiente para construir uma interface personalizada sem precisar desenvolver todos os componentes do zero.

**SQLite**

É a escolha inicial para persistência.

Considerando o uso pessoal, um único usuário e acesso por no máximo dois dispositivos, não existe necessidade técnica de começar com PostgreSQL.

O SQLite oferece:
- Banco simples e leve.
- Armazenamento em um único arquivo.
- Pouca manutenção.
- Transações.
- Suporte a JSON.
- Busca textual por meio do FTS5.
- Adequação ao volume esperado do projeto.

A aplicação deverá acessar o banco por meio de uma camada de serviços, sem espalhar consultas SQL pelos componentes.

**Zod**

Será utilizado para validar os dados recebidos e garantir a integridade das estruturas das fichas.

### ORM

Não é necessário introduzir Prisma inicialmente.

O acesso ao SQLite pode ser feito por uma biblioteca compatível com o ambiente escolhido, como better-sqlite3 em um servidor Node.js, ou outra solução adequada ao runtime.

A escolha definitiva deve considerar compatibilidade com Next.js e a estratégia de hospedagem.

---

## 4. Estratégia de armazenamento

A aplicação utilizará duas categorias principais de dados.

### 4.1. Dados estáticos

As opções fixas utilizadas em selects e formulários serão armazenadas em arquivos JSON versionados no próprio repositório.

Exemplos:

- classes.json
- species.json
- backgrounds.json
- alignments.json
- skills.json
- languages.json
- equipment.json
- spells.json

Esses arquivos serão importados diretamente pelo TypeScript.

Não há necessidade de criar uma API ou tabela no banco para consultar opções estáticas nesta primeira versão.

Os dados devem ter estruturas tipadas e validação apropriada.

### 4.2. Dados dos personagens

Os personagens serão persistidos no SQLite.

A proposta é manter uma tabela principal chamada `characters`.

Campos sugeridos:

| Campo | Finalidade |
|---|---|
| id | Identificador |
| name | Nome do personagem |
| level | Nível |
| class | Classe principal |
| species | Espécie |
| rules_version | Versão predominante das regras |
| sheet_data | Dados completos da ficha |
| schema_version | Versão da estrutura JSON |
| created_at | Data de criação |
| updated_at | Última atualização |

Os campos mais utilizados para pesquisa e ordenação devem permanecer em colunas próprias.

O restante da ficha será armazenado em `sheet_data`, utilizando JSON.

### 4.3. Estrutura da ficha

A ficha deverá ter uma estrutura organizada e tipada.

Exemplo conceitual:

```ts
interface CharacterSheetData {
  identity: IdentityData;
  abilities: AbilityScores;
  combat: CombatData;
  skills: SkillData;
  proficiencies: ProficiencyData;
  attacks: AttackData[];
  features: FeatureData[];
  spells: SpellData;
  equipment: EquipmentData;
  personality: PersonalityData;
}
```

A estrutura definitiva será construída conforme as funcionalidades forem implementadas.

### 4.4. Versionamento

O campo `schema_version` permitirá identificar a versão da estrutura da ficha.

Caso a estrutura JSON mude futuramente, será possível criar migrações para atualizar personagens antigos.

Isso é importante para evitar que mudanças na aplicação tornem fichas previamente salvas incompatíveis.

---

## 5. Arquitetura e organização

A aplicação deve utilizar uma arquitetura modular simples.

Estrutura inicial sugerida:

```text
src/
├── app/
│   ├── dashboard/
│   ├── characters/
│   └── layout.tsx
│
├── modules/
│   └── characters/
│       ├── components/
│       ├── data/
│       ├── calculations/
│       ├── schemas/
│       ├── types/
│       └── services/
│
├── components/
├── lib/
│   └── database/
└── types/
```

### Responsabilidades

**app/**
- Rotas.
- Layouts.
- Páginas.

**modules/characters/**
- Funcionalidades relacionadas aos personagens.
- Componentes específicos da ficha.
- Dados estáticos.
- Cálculos.
- Tipos.
- Validações.
- Serviços de persistência.

**lib/database/**
- Inicialização do banco.
- Conexão.
- Configurações.
- Utilitários de acesso.

A estrutura poderá evoluir conforme o projeto crescer. Não é necessário criar todos os diretórios antecipadamente.

### Separação da lógica

Os cálculos de D&D devem permanecer fora dos componentes React.

A interface deve consumir funções e serviços responsáveis por processar os dados.

Isso evita duplicação e facilita testes.

---

## 6. Experiência visual

A interface é uma das prioridades do projeto.

O objetivo não é apenas reproduzir um formulário tradicional de ficha, mas construir uma experiência agradável de criação e manutenção de personagens.

Diretrizes:

- Interface moderna e temática, sem prejudicar a legibilidade.
- Hierarquia visual clara.
- Organização por seções.
- Formulários intuitivos.
- Boa apresentação de atributos e informações de combate.
- Responsividade.
- Feedback visual de salvamento.
- Facilidade para editar informações rapidamente.

A identidade visual definitiva será definida durante a etapa de design.

---

## 7. Acesso e persistência

A aplicação será projetada para uso pessoal.

O banco SQLite deverá ser acessado exclusivamente pelo processo servidor da aplicação.

Os dispositivos clientes não devem abrir ou manipular diretamente o arquivo do banco.

Para acesso por dois dispositivos, a aplicação poderá ser executada em um servidor único, permitindo que ambos utilizem a mesma instância e os mesmos dados.

A infraestrutura de hospedagem não faz parte do escopo funcional deste documento.

---

## 8. Segurança e integridade

Mesmo sendo uma aplicação pessoal, alguns cuidados são necessários:

- Validar dados com Zod.
- Validar operações de criação e edição.
- Evitar acesso direto ao banco pelo cliente.
- Proteger operações de exclusão e alteração.
- Realizar backups periódicos.
- Tratar erros de persistência.
- Evitar perda de alterações durante o autosave.

---

## 9. Etapas de desenvolvimento

### Fase 1 — Fundação
- Inicialização do Next.js.
- Configuração do TypeScript.
- Configuração do Tailwind e Shadcn/UI.
- Estrutura inicial.
- Configuração do SQLite.
- Definição dos tipos e schemas.

### Fase 2 — Dashboard
- Listagem de personagens.
- Criação.
- Edição.
- Duplicação.
- Exclusão.
- Pesquisa e filtros.

### Fase 3 — Ficha
- Identificação.
- Atributos.
- Combate.
- Perícias.
- Salvaguardas.
- Ataques.
- Características.
- Magias.
- Inventário.
- Personalidade.

### Fase 4 — Cálculos
- Modificadores.
- Proficiência.
- Perícias.
- Salvaguardas.
- Iniciativa.
- CA.
- Ataques.
- Conjuração.

### Fase 5 — Persistência
- Autosave.
- Recuperação.
- Tratamento de erros.
- Versionamento dos dados.

### Fase 6 — Refinamento
- Responsividade.
- Melhorias de UX.
- Impressão.
- Exportação PDF.

---

## 10. Critérios de conclusão do MVP

A primeira versão será considerada funcional quando:

- O usuário conseguir criar e editar personagens.
- Os personagens forem persistidos corretamente.
- O dashboard permitir gerenciar as fichas.
- Os cálculos básicos funcionarem.
- Os valores manuais puderem ser sobrescritos.
- O sistema suportar conteúdos de 2014 e 2024.
- O autosave funcionar de maneira confiável.
- A interface funcionar em desktop e laptop.
- Os dados puderem ser recuperados após fechar e reabrir a aplicação.

---

## 11. Princípios do projeto

1. Evitar overengineering.
2. Priorizar a experiência de preenchimento.
3. Não implementar funcionalidades que não sejam necessárias ao MVP.
4. Manter cálculos independentes da interface.
5. Utilizar JSON para estruturas flexíveis e dados estáticos quando apropriado.
6. Utilizar SQLite enquanto ele atender às necessidades reais.
7. Não introduzir dependências de infraestrutura sem necessidade.
8. Manter os dados versionados e preparados para futuras alterações.

**Resultado esperado:** uma aplicação pessoal, leve e agradável para criar e administrar fichas de D&D 5e, sem depender de serviços pagos ou de uma infraestrutura complexa.