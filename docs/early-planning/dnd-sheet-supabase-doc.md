# D&D Character Creator — Planejamento técnico e integração com Supabase

**Versão:** Atualização de arquitetura — novembro de 2026  
**Status:** Planejamento técnico  
**Escopo:** Aplicação pessoal para criação e gerenciamento de fichas de personagens de D&D.

---

## 1. Visão geral do projeto

O D&D Character Creator será uma aplicação web pessoal para criar, editar, visualizar e gerenciar fichas de personagens de Dungeons & Dragons.

A proposta é oferecer uma experiência mais prática e agradável para organizar personagens, consultar informações durante sessões e acompanhar seus atributos, equipamentos, magias e características.

A aplicação será desenvolvida inicialmente para uso individual. Não existe intenção de transformá-la em uma plataforma multiusuário ou em um serviço público para outros jogadores.

### 1.1 Objetivos principais

- Criar, editar, duplicar e excluir personagens.
- Visualizar todos os personagens em um dashboard.
- Organizar as informações em uma ficha estruturada.
- Automatizar cálculos comuns da ficha.
- Permitir ajustes manuais quando necessário.
- Salvar alterações automaticamente.
- Armazenar imagens de personagens e, eventualmente, de itens.
- Proteger o acesso à aplicação por autenticação.
- Permitir gerar e exportar fichas em PDF.

### 1.2 Fora do escopo inicial

Não fazem parte da primeira versão:

- Gerenciamento de campanhas.
- Mapas, grids ou ferramentas de combate em tempo real.
- Gerenciamento de grupos de jogadores.
- Compartilhamento público de fichas.
- Sistema de permissões para múltiplos usuários.
- Integração com 5eTools.
- RAG, IA ou geração automática de personagens.
- Hospedagem de PDFs exportados.
- Suporte inicial a outros sistemas de RPG.

A arquitetura poderá evoluir futuramente, mas a primeira implementação deve permanecer simples e focada em D&D.

---

## 2. Stack tecnológica

A aplicação utilizará uma stack baseada em Next.js e Supabase, com hospedagem na Vercel.

| Tecnologia | Responsabilidade |
|---|---|
| Next.js | Framework principal da aplicação |
| React | Construção da interface |
| TypeScript | Tipagem e segurança no desenvolvimento |
| Tailwind CSS | Estilização |
| Shadcn/UI | Componentes de interface |
| Supabase PostgreSQL | Persistência dos personagens e dados |
| Supabase Auth | Autenticação e proteção de acesso |
| Supabase Storage | Armazenamento de imagens |
| Zod | Validação de dados |
| Vercel | Hospedagem e deploy |

### 2.1 Por que Supabase?

O Supabase reúne os serviços necessários para o projeto em uma única plataforma:

- PostgreSQL para persistência dos dados.
- Storage para imagens.
- Auth para autenticação.
- Row Level Security (RLS) para controle de acesso aos dados.

Isso evita manter diferentes serviços para banco de dados, arquivos e autenticação.

Não existe necessidade concreta de começar com Neon + Cloudflare R2 ou outra combinação de serviços. O volume de arquivos esperado é pequeno e o Supabase atende ao cenário atual.

### 2.2 Por que PostgreSQL em vez de SQLite?

Como a aplicação será hospedada na Vercel, utilizar um banco PostgreSQL gerenciado simplifica a infraestrutura.

O banco não dependerá de um arquivo local ou de um servidor próprio em execução.

Além disso, o PostgreSQL oferece suporte a JSONB, o que permite armazenar estruturas flexíveis para os dados específicos das fichas sem precisar criar uma tabela para cada atributo ou característica.

---

## 3. Arquitetura geral

A arquitetura será composta por três partes principais:

1. **Aplicação:** interface, autenticação e regras de negócio.
2. **Banco de dados:** personagens, metadados e dados das fichas.
3. **Armazenamento:** imagens associadas aos personagens e itens.

A Vercel hospedará a aplicação Next.js, enquanto o Supabase ficará responsável pelos dados, autenticação e arquivos.

### 3.1 Fluxo geral

```text
                  Usuário
                     |
                     v
             Aplicação Next.js
                  Vercel
                     |
          +----------+----------+
          |          |          |
          v          v          v
       Supabase   Supabase   Supabase
        Auth      Database   Storage
          |          |          |
          v          v          v
       Sessão    Personagens   Imagens
                 e fichas
```

A aplicação será responsável por apresentar os dados e executar os cálculos. O Supabase será responsável por persistir e proteger as informações.

### 3.2 Responsabilidades

**Next.js**
- Renderização e navegação.
- Interface de autenticação.
- Proteção das rotas.
- Comunicação com o Supabase.
- Validação dos dados recebidos.
- Regras de negócio e cálculos da ficha.
- Geração e exportação de PDFs.

**Supabase Database**
- Persistência dos personagens.
- Armazenamento dos dados das fichas.
- Registro dos caminhos das imagens.
- Controle de acesso por RLS.

**Supabase Storage**
- Armazenamento de retratos.
- Armazenamento de imagens de itens.
- Recuperação e exclusão dos arquivos.

**Supabase Auth**
- Login do proprietário da aplicação.
- Gerenciamento de sessão.
- Logout e recuperação de acesso, quando necessário.

---

## 4. Banco de dados — Supabase PostgreSQL

O banco será utilizado para armazenar os personagens e suas informações.

A estrutura deve equilibrar organização relacional e flexibilidade. Não é necessário transformar cada campo da ficha em uma coluna individual.

### 4.1 Tabela `characters`

Tabela principal da aplicação.

| Campo | Tipo | Descrição |
|---|---|---|
| id | uuid | Identificador do personagem |
| user_id | uuid | Proprietário do registro |
| name | text | Nome do personagem |
| system | text | Sistema de RPG |
| rules_version | text | Versão de regras utilizada |
| class | text | Classe principal |
| level | integer | Nível |
| species | text | Espécie |
| background | text | Antecedente |
| portrait_path | text | Caminho da imagem principal |
| sheet_data | jsonb | Dados completos da ficha |
| created_at | timestamptz | Data de criação |
| updated_at | timestamptz | Última atualização |

Alguns campos poderão ser ajustados durante a implementação, conforme a estrutura final da ficha.

Os campos principais permitem realizar consultas, filtros e ordenações sem precisar interpretar todo o JSON.

O campo `sheet_data` armazena as informações mais específicas e variáveis da ficha.

### 4.2 Estrutura de `sheet_data`

O JSONB concentrará os dados que não precisam necessariamente de colunas próprias.

Uma organização inicial possível:

```ts
type CharacterSheetData = {
  abilities: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
  };

  combat: {
    armorClass: number;
    initiative: number;
    speed: number;
    hitPoints: {
      current: number;
      maximum: number;
      temporary: number;
    };
    hitDice: {
      total: number;
      used: number;
    };
  };

  proficiencies: {
    savingThrows: string[];
    skills: string[];
    tools: string[];
    languages: string[];
  };

  inventory: InventoryItem[];
  spells: SpellEntry[];
  features: FeatureEntry[];

  biography: {
    appearance?: string;
    personality?: string;
    ideals?: string;
    bonds?: string;
    flaws?: string;
    backstory?: string;
  };

  notes: string[];
};
```

Essa estrutura é apenas uma referência inicial. Os tipos definitivos devem acompanhar a implementação da ficha e suas funcionalidades.

Não é necessário criar uma estrutura genérica que tente representar todos os sistemas de RPG desde o início.

### 4.3 Edições de D&D

A aplicação deverá considerar as versões de regras de 2014 e 2024.

A origem da regra ou conteúdo poderá ser registrada quando for relevante, mas a aplicação não deverá impor uma validação rígida que impeça a combinação de elementos das duas versões.

A ideia é permitir que o usuário monte a ficha conforme suas necessidades.

### 4.4 Persistência e cálculos

Os dados persistidos devem representar o estado da ficha, mas os cálculos não precisam ser armazenados como fonte principal de verdade.

Por exemplo:

- Modificadores de atributos.
- Bônus de proficiência.
- Bônus de perícias.
- Iniciativa calculada.
- CD de magias.
- Valores derivados de atributos.

Esses valores serão calculados em TypeScript.

Quando houver necessidade de sobrescrever um valor calculado, a aplicação deverá registrar essa alteração explicitamente, diferenciando o valor calculado do valor manual.

Isso evita que um novo cálculo apague uma personalização do usuário.

### 4.5 Relacionamento entre tabelas

A estrutura inicial deve ser pequena:

```text
auth.users
    |
    | 1:N
    |
characters
    |
    | 1:N
    |
character_images
```

A tabela `auth.users` será administrada pelo Supabase Auth.

A tabela `characters` armazenará os personagens.

A tabela `character_images` poderá armazenar os metadados das imagens associadas a cada personagem.

Não há necessidade de criar tabelas para campanhas, grupos, mapas ou outros recursos que não fazem parte do escopo.

### 4.6 Tabela `character_images`

Como o projeto terá imagens de personagens e, eventualmente, imagens de itens, os arquivos serão armazenados no Storage e seus caminhos serão registrados no PostgreSQL.

Estrutura sugerida:

| Campo | Tipo | Descrição |
|---|---|---|
| id | uuid | Identificador |
| character_id | uuid | Personagem relacionado |
| user_id | uuid | Proprietário |
| storage_path | text | Caminho do arquivo no Storage |
| type | text | Tipo da imagem |
| related_item_key | text | Identificador opcional do item |
| created_at | timestamptz | Data de criação |

O campo `type` poderá distinguir, por exemplo:

- `portrait`: imagem principal do personagem.
- `item`: imagem de um item do inventário.

O campo `related_item_key` será opcional e poderá associar uma imagem a um item armazenado em `sheet_data`.

Essa tabela não armazena os bytes das imagens. Ela apenas mantém os metadados necessários para localizar e relacionar os arquivos.

Caso a implementação inicial não tenha galeria ou múltiplas imagens por personagem, a estrutura poderá ser simplificada. Não é necessário antecipar complexidade que ainda não existe.

---

## 5. Supabase Storage — imagens

O Supabase Storage será utilizado exclusivamente para imagens relacionadas aos personagens.

### 5.1 O que será armazenado?

- Retratos dos personagens.
- Imagens de itens do inventário, caso necessário.
- Eventualmente outras imagens diretamente relacionadas à ficha.

Não serão armazenados:

- Mapas.
- Arquivos de campanhas.
- PDFs exportados.
- Documentos externos.
- Backups da aplicação.

O objetivo é manter o Storage simples e limitado ao que realmente precisa estar disponível junto à ficha.

### 5.2 Organização dos arquivos

Sugestão de estrutura:

```text
character-images/
  user-id/
    character-id/
      portrait.webp
      items/
        item-id.webp
```

O identificador do usuário e do personagem ajuda a organizar os arquivos e aplicar políticas de acesso.

Os nomes dos arquivos devem ser previsíveis e seguros, evitando depender diretamente do nome do personagem ou do item.

### 5.3 Bucket privado

O bucket `character-images` deverá ser privado.

Como a aplicação é de uso individual e exige autenticação, não existe motivo para deixar os arquivos publicamente acessíveis.

A recuperação das imagens deverá acontecer por meio de uma sessão autenticada ou de URLs assinadas com validade limitada.

### 5.4 Políticas de acesso

O Storage utiliza políticas RLS sobre `storage.objects`.

As operações devem ser permitidas somente para o usuário autenticado e somente dentro do diretório correspondente ao seu identificador.

As políticas deverão controlar:

- Leitura de imagens.
- Upload de imagens.
- Atualização de arquivos.
- Exclusão de arquivos.

A estrutura de diretórios deve permitir verificar o identificador do usuário no primeiro nível do caminho.

### 5.5 Restrições de arquivos

A aplicação deverá limitar os formatos aceitos e o tamanho dos uploads.

Formatos iniciais recomendados:

- JPEG / JPG.
- PNG.
- WebP.

Não há necessidade de aceitar SVG ou formatos arbitrários para o uso inicial.

O limite de tamanho deve ser definido no bucket e validado também na interface. Um limite inicial de 5 MB por imagem é razoável e pode ser ajustado conforme os testes.

### 5.6 Exclusão de imagens

Ao excluir um personagem, suas imagens também deverão ser removidas do Storage.

Essa operação deve considerar a possibilidade de falha parcial: por exemplo, o personagem ser removido do banco, mas algum arquivo permanecer no Storage.

A implementação deve tratar essa situação de forma segura, evitando arquivos órfãos sempre que possível.

### 5.7 Abstração do Storage

O acesso aos arquivos deve ficar concentrado em um módulo específico, por exemplo:

```text
src/
  services/
    character-image-service.ts
```

Esse serviço será responsável por:

- Fazer upload.
- Recuperar imagens.
- Gerar URLs assinadas, quando necessário.
- Excluir arquivos.
- Retornar os caminhos utilizados pelo banco.

A interface não deverá depender diretamente de detalhes internos do Supabase Storage.

Isso mantém a implementação organizada e permite trocar o serviço de armazenamento futuramente sem reescrever os componentes visuais.

---

## 6. Supabase Auth — autenticação individual

A aplicação será hospedada na web, mas não deverá ser acessível livremente por qualquer pessoa.

O usuário deseja utilizar a aplicação exclusivamente para si, sem intenção de oferecer cadastro ou suporte a outros usuários.

Portanto, a autenticação será utilizada como uma camada de proteção, e não como o início de uma plataforma multiusuário.

### 6.1 Modelo de autenticação

Será utilizado o Supabase Auth.

O fluxo inicial será:

1. O usuário acessa a aplicação.
2. Caso não esteja autenticado, é redirecionado para a tela de login.
3. Informa suas credenciais.
4. O Supabase valida a autenticação.
5. A sessão é estabelecida.
6. O usuário acessa o dashboard e suas fichas.

A aplicação deverá oferecer logout.

### 6.2 Cadastro desabilitado

Não haverá página pública de cadastro.

A conta será criada manualmente pelo proprietário no painel do Supabase, e o registro público de novos usuários deverá permanecer desabilitado.

Assim, mesmo que alguém encontre a URL da aplicação, não poderá simplesmente criar uma conta e começar a utilizá-la.

### 6.3 Proteção das rotas

As páginas internas deverão exigir uma sessão válida.

Exemplos:

```text
/login
/dashboard
/characters
/characters/new
/characters/[id]
```

A tela de login será pública. As demais rotas deverão ser protegidas.

A verificação deverá acontecer no servidor, além das verificações necessárias na interface.

Não basta esconder componentes ou redirecionar o usuário no frontend.

### 6.4 Integração com Next.js

A integração deverá utilizar os pacotes oficiais:

```bash
npm install @supabase/supabase-js @supabase/ssr
```

O pacote `@supabase/ssr` será utilizado para gerenciar sessões por cookies no ambiente Next.js.

A implementação deverá contemplar:

- Cliente Supabase para o navegador.
- Cliente Supabase para o servidor.
- Atualização da sessão por Proxy/Middleware, conforme a versão do Next.js utilizada.
- Verificação da identidade do usuário nas operações protegidas.

A configuração deve seguir a documentação oficial correspondente à versão do Next.js adotada.

### 6.5 Segurança mesmo com apenas um usuário

Apesar de a aplicação ter somente um usuário, os dados não deverão ficar desprotegidos.

A tabela `characters` e as demais tabelas expostas deverão utilizar Row Level Security (RLS).

As políticas devem permitir operações somente quando o identificador do usuário autenticado corresponder ao proprietário do registro.

Exemplo conceitual:

```sql
auth.uid() = user_id
```

A mesma lógica deverá ser aplicada à tabela de imagens.

Isso cria uma proteção no próprio banco de dados, não dependendo exclusivamente das verificações feitas pela aplicação.

### 6.6 Chaves e variáveis de ambiente

As credenciais do Supabase deverão ser configuradas por variáveis de ambiente.

Exemplo:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

A chave pública pode ser utilizada no cliente desde que o banco e o Storage estejam corretamente protegidos por RLS.

Chaves secretas ou de serviço jamais deverão ser expostas ao navegador ou versionadas no Git.

O projeto deverá utilizar as chaves apropriadas para o ambiente e a configuração atual do Supabase.

---

## 7. PDFs — geração e exportação

A aplicação poderá permitir exportar uma ficha em PDF.

Entretanto, os arquivos exportados não precisarão ser hospedados no Supabase Storage.

### 7.1 Funcionamento esperado

1. O usuário abre a ficha.
2. Solicita a exportação.
3. A aplicação prepara uma versão formatada da ficha.
4. O navegador gera ou recebe o PDF.
5. O arquivo é baixado pelo usuário.

O PDF será um arquivo de saída, não uma informação persistida pela aplicação.

### 7.2 Justificativa

Hospedar os PDFs adicionaria armazenamento e gerenciamento de arquivos sem uma necessidade real.

Como o objetivo é consultar e editar os personagens pela própria aplicação, basta disponibilizar a exportação quando o usuário desejar.

A geração de PDF poderá ser implementada em uma etapa posterior, sem interferir na arquitetura principal.

---

## 8. Salvamento e sincronização

Os personagens deverão ser persistidos no Supabase PostgreSQL.

A aplicação terá autosave para evitar que o usuário precise salvar manualmente cada alteração.

### 8.1 Autosave

O fluxo recomendado:

1. O usuário altera um campo.
2. A aplicação atualiza o estado local.
3. Um pequeno debounce evita enviar uma requisição a cada tecla digitada.
4. A alteração é persistida no Supabase.
5. A interface informa o estado do salvamento.

Estados possíveis:

- Alterações pendentes.
- Salvando.
- Salvo.
- Erro ao salvar.

### 8.2 Consistência dos dados

O autosave deverá evitar sobrescrever alterações mais recentes com respostas antigas.

A implementação deve considerar:

- Debounce.
- Controle de requisições pendentes.
- Tratamento de erros.
- Atualização de `updated_at`.
- Feedback visual de salvamento.

Não é necessário implementar sincronização em tempo real entre múltiplos usuários ou colaboração simultânea.

O uso esperado é individual, podendo acontecer em mais de um dispositivo.

### 8.3 Backup

Como os dados estarão em um serviço gerenciado, não será necessário manter um servidor próprio para o banco.

Ainda assim, é importante considerar uma rotina de backup independente.

O plano gratuito do Supabase possui limitações em relação a backups automáticos. Portanto, deverá existir uma maneira de exportar os dados do PostgreSQL periodicamente.

As imagens também precisam ser consideradas em qualquer estratégia de backup, pois uma exportação do banco não inclui automaticamente os arquivos do Storage.

A rotina pode ser simples, sem necessidade de construir um sistema de backup sofisticado dentro da aplicação.

---

## 9. Organização sugerida do projeto

A estrutura deverá separar interface, regras de negócio, integração com serviços externos e tipos.

Uma organização inicial possível:

```text
src/
  app/
    login/
    dashboard/
    characters/
      new/
      [id]/

  components/
    ui/
    character/
    sheet/

  features/
    characters/
      components/
      hooks/
      services/
      schemas/
      types/

    sheet/
      components/
      calculations/
      schemas/
      types/

  lib/
    supabase/
      client.ts
      server.ts

  services/
    character-image-service.ts

  types/
    database.types.ts
```

Essa estrutura é uma referência, não uma exigência de criar todos os diretórios desde o primeiro dia.

Os módulos devem ser criados conforme as funcionalidades forem implementadas.

### 9.1 Supabase e tipos

Os tipos do banco deverão ser mantidos em TypeScript.

Sempre que possível, utilizar os tipos gerados pelo Supabase para representar as tabelas e operações.

Os tipos específicos da ficha deverão permanecer separados dos tipos gerados para o banco.

Isso evita misturar a estrutura de persistência com a modelagem completa do domínio.

---

## 10. Deploy e ambientes

### 10.1 Vercel

A aplicação será hospedada na Vercel.

O deploy será conectado ao repositório Git, permitindo publicar atualizações a partir dos commits.

A Vercel ficará responsável por:

- Hospedar a aplicação Next.js.
- Gerenciar builds e deploys.
- Configurar variáveis de ambiente.
- Disponibilizar previews para alterações, quando necessário.

### 10.2 Supabase

O Supabase será responsável pelos serviços persistentes.

A configuração inicial envolverá:

1. Criar o projeto Supabase.
2. Configurar o PostgreSQL.
3. Criar as tabelas necessárias.
4. Habilitar e configurar RLS.
5. Criar o bucket privado de imagens.
6. Configurar as políticas de Storage.
7. Criar manualmente a conta do proprietário.
8. Configurar as variáveis de ambiente na Vercel.

### 10.3 Desenvolvimento e produção

O projeto deverá utilizar variáveis de ambiente diferentes para desenvolvimento e produção.

O `.env.local` ficará restrito ao ambiente local e não deverá ser versionado.

As credenciais de produção serão configuradas diretamente na Vercel.

As alterações no banco deverão ser versionadas por meio de migrations SQL, evitando depender exclusivamente de alterações manuais feitas no painel.

---

## 11. Segurança

Mesmo sendo uma aplicação pessoal, alguns cuidados são importantes.

### Requisitos

- Autenticação obrigatória nas rotas internas.
- Cadastro público desabilitado.
- RLS habilitado nas tabelas expostas.
- Políticas de acesso por `user_id`.
- Bucket de imagens privado.
- Políticas de Storage para operações de arquivos.
- Validação de dados com Zod.
- Validação de formato e tamanho de imagens.
- Chaves secretas mantidas no servidor.
- Nenhuma credencial versionada no Git.

A segurança deverá existir tanto na camada da aplicação quanto na infraestrutura do Supabase.

A autenticação não substitui as políticas de acesso ao banco e ao Storage.

---

## 12. Escopo de implementação

A implementação deverá acontecer em etapas, priorizando a infraestrutura mínima necessária para começar a desenvolver a ficha.

### Etapa 1 — Configuração da infraestrutura

- Criar o projeto Supabase.
- Configurar variáveis de ambiente.
- Instalar e configurar os clientes Supabase.
- Preparar a integração com Next.js.
- Criar a primeira migration.
- Configurar o deploy na Vercel.

**Resultado esperado:** aplicação conectada ao Supabase e pronta para persistir dados.

### Etapa 2 — Autenticação

- Criar a tela de login.
- Configurar o Supabase Auth.
- Criar a conta individual.
- Desabilitar cadastros públicos.
- Proteger as rotas internas.
- Implementar logout.
- Validar o comportamento de sessão.

**Resultado esperado:** somente o proprietário consegue acessar a aplicação.

### Etapa 3 — Banco de dados

- Criar a tabela `characters`.
- Definir os campos principais.
- Preparar o campo JSONB `sheet_data`.
- Criar a tabela de imagens, caso a implementação da galeria já exija esse relacionamento.
- Configurar chaves estrangeiras.
- Habilitar RLS.
- Criar as políticas de acesso.
- Preparar os tipos TypeScript.

**Resultado esperado:** estrutura de persistência funcional e protegida.

### Etapa 4 — Gerenciamento de personagens

- Criar personagem.
- Editar personagem.
- Duplicar personagem.
- Excluir personagem.
- Listar personagens.
- Implementar dashboard.
- Adicionar busca e filtros.
- Integrar autosave.

**Resultado esperado:** gerenciamento completo dos personagens com persistência real.

### Etapa 5 — Storage de imagens

- Criar bucket privado.
- Configurar políticas de acesso.
- Implementar upload.
- Implementar recuperação das imagens.
- Implementar exclusão.
- Relacionar imagens aos personagens e itens.
- Tratar falhas e arquivos órfãos.

**Resultado esperado:** imagens disponíveis nas fichas sem armazenar arquivos diretamente no PostgreSQL.

### Etapa 6 — Ficha e cálculos

- Implementar estrutura da ficha.
- Criar seções e componentes.
- Implementar cálculos automáticos.
- Permitir sobrescritas manuais.
- Implementar inventário.
- Implementar magias.
- Implementar características e demais informações.
- Validar persistência de todos os campos.

**Resultado esperado:** ficha funcional e integrada ao banco.

### Etapa 7 — Exportação e refinamento

- Implementar exportação para PDF.
- Melhorar estados de carregamento e salvamento.
- Tratar erros.
- Validar responsividade.
- Testar autenticação e permissões.
- Revisar experiência geral.

**Resultado esperado:** primeira versão utilizável e estável.

---

## 13. Critérios de aceitação da arquitetura

A integração estará suficientemente concluída quando:

- [ ] A aplicação estiver hospedada na Vercel.
- [ ] O Next.js estiver conectado ao Supabase.
- [ ] O login individual estiver funcionando.
- [ ] Não for possível realizar cadastro público.
- [ ] As rotas internas exigirem autenticação.
- [ ] O PostgreSQL persistir os personagens.
- [ ] Os dados flexíveis da ficha estiverem armazenados em JSONB.
- [ ] As tabelas estiverem protegidas por RLS.
- [ ] O Storage aceitar imagens de personagens e itens.
- [ ] Os arquivos estiverem em bucket privado.
- [ ] As políticas impedirem acesso não autorizado aos arquivos.
- [ ] O autosave persistir alterações corretamente.
- [ ] A exclusão de personagens considerar seus arquivos associados.
- [ ] A aplicação não depender de um servidor local ligado.
- [ ] A exportação de PDF não exigir armazenamento permanente no Supabase.

---

## 14. Decisões arquiteturais consolidadas

| Decisão | Escolha |
|---|---|
| Framework | Next.js |
| Linguagem | TypeScript |
| Interface | React + Tailwind + Shadcn/UI |
| Hospedagem | Vercel |
| Banco de dados | Supabase PostgreSQL |
| Autenticação | Supabase Auth |
| Usuários | Um único usuário, sem cadastro público |
| Controle de acesso | RLS |
| Armazenamento de imagens | Supabase Storage |
| Bucket | Privado |
| Tipos de arquivos | Imagens de personagens e itens |
| PDFs | Gerados para download, sem hospedagem |
| Dados flexíveis | JSONB |
| Validação | Zod |
| ORM | Não utilizar inicialmente |
| Cálculos | TypeScript |
| Campanhas e mapas | Fora do escopo |
| 5eTools e RAG | Fora do escopo inicial |
| Outros sistemas de RPG | Fora do escopo inicial |

### 14.1 Decisão sobre R2

Não utilizar Cloudflare R2 neste momento.

O volume esperado de arquivos é pequeno, limitado principalmente a imagens de personagens e itens. O Supabase Storage atende a essa necessidade e mantém banco, autenticação e arquivos no mesmo ecossistema.

A possibilidade de utilizar R2 poderá ser reavaliada caso o volume de armazenamento ou transferência de arquivos aumente significativamente.

A eventual expansão para outros sistemas de RPG, por si só, não justifica essa migração.

### 14.2 Decisão sobre autenticação

Utilizar Supabase Auth mesmo com apenas um usuário.

O objetivo é impedir o acesso público à aplicação hospedada na web. Não haverá cadastro de novos usuários, gerenciamento de contas ou funcionalidades sociais.

### 14.3 Decisão sobre PDFs

Não utilizar Storage para PDFs exportados.

A aplicação deverá gerar o arquivo quando solicitado e disponibilizar o download diretamente ao usuário.

---

## 15. Referências oficiais

- [Supabase — Documentação geral](https://supabase.com/docs)
- [Supabase — Next.js Quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Supabase — Server-Side Auth](https://supabase.com/docs/guides/auth/server-side)
- [Supabase — Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase — Storage](https://supabase.com/docs/guides/storage)
- [Supabase — Storage Access Control](https://supabase.com/docs/guides/storage/security/access-control)
- [Vercel — Documentação](https://vercel.com/docs)

---

## Considerações finais

A arquitetura proposta prioriza simplicidade e adequação ao uso real da aplicação.

O projeto não precisa de infraestrutura para campanhas, mapas, colaboração, compartilhamento de arquivos ou múltiplos usuários. Também não precisa de um serviço de armazenamento separado para imagens ou de uma estrutura complexa de persistência.

A combinação de Next.js, Vercel e Supabase oferece os recursos necessários para desenvolver, hospedar e utilizar a aplicação sem manter um servidor próprio.

O principal cuidado arquitetural será manter a separação entre a lógica da ficha, a persistência dos dados e o armazenamento de imagens. Isso permite evoluir o projeto sem criar complexidade desnecessária desde o início.