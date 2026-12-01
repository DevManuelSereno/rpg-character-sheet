# D&D Character Creator
## Plano de expansão: integração de conteúdo, RAG e infraestrutura

**Versão:** 1.0  
**Natureza:** Documento complementar e independente do planejamento principal.

---

## 1. Objetivo

Este documento descreve uma possível evolução do D&D Character Creator, acrescentando funcionalidades de consulta de conteúdo, integração com fontes externas, inteligência artificial local e infraestrutura de hospedagem própria.

O objetivo é ampliar as capacidades da aplicação sem tornar essas funcionalidades obrigatórias para o funcionamento do Sheet Maker.

O projeto principal deve continuar funcionando normalmente mesmo que todas as funcionalidades descritas aqui estejam desativadas ou não implementadas.

### Princípios

- Não depender de APIs pagas.
- Priorizar ferramentas gratuitas e open source.
- Executar a IA localmente.
- Manter o conteúdo sob controle do usuário.
- Evitar dependências desnecessárias.
- Preservar a possibilidade de utilizar SQLite.
- Permitir migração para PostgreSQL caso exista uma necessidade concreta.
- Manter a integração de conteúdo independente da interface.

---

## 2. Integração com 5eTools

### 2.1. Objetivo

Adicionar uma camada de conteúdo que permita consultar informações de D&D diretamente na aplicação.

Exemplos:

- Classes e subclasses.
- Espécies.
- Antecedentes.
- Magias.
- Equipamentos.
- Características.
- Talentos.
- Regras.
- Outras opções disponíveis nas fontes utilizadas.

O objetivo inicial não é criar uma cópia completa do 5eTools, mas permitir que o Sheet Maker utilize informações estruturadas para facilitar a criação e edição dos personagens.

### 2.2. Estratégia de integração

A abordagem recomendada é importar e normalizar os dados.

Fluxo:

1. Identificar fontes e arquivos disponíveis.
2. Obter os dados.
3. Processar os arquivos.
4. Normalizar as estruturas.
5. Validar os registros.
6. Armazenar o conteúdo no banco.
7. Disponibilizar os dados por meio de serviços internos.

Não depender de requisições ao site do 5eTools durante cada abertura de ficha.

### 2.3. Adaptador de conteúdo

Criar um módulo responsável por converter diferentes formatos de origem para um formato interno padronizado.

Exemplo conceitual:

```ts
interface ContentEntry {
  id: string;
  name: string;
  type: ContentType;

  source: {
    name: string;
    edition?: string;
    reference?: string;
  };

  data: Record<string, unknown>;
}
```

A estrutura definitiva deverá ser específica para cada categoria de conteúdo, com validação Zod.

### 2.4. Licenciamento

É fundamental separar a licença do código-fonte da licença dos conteúdos.

O repositório do 5eTools possui código sob licença MIT, mas isso não torna automaticamente todo o conteúdo dos livros disponível para redistribuição.

O projeto deverá:
- Priorizar conteúdos com licença compatível.
- Considerar SRD 5.1 e SRD 5.2.1 sob CC-BY-4.0.
- Manter atribuição e informações de origem.
- Identificar conteúdos proprietários.
- Não redistribuir material protegido sem autorização.
- Registrar a licença e a fonte dos dados importados.

A utilização de arquivos do 5eTools deve ser analisada conforme a licença específica de cada conteúdo.

---

## 3. Content Engine

### 3.1. Responsabilidade

O Content Engine será responsável por centralizar o acesso ao conteúdo de D&D.

Ele não será uma engine de regras nem dependerá de IA.

Sua função é disponibilizar dados estruturados e permitir que a aplicação consulte informações de maneira organizada.

### 3.2. Funcionalidades

- Pesquisa de conteúdo.
- Filtros por categoria.
- Filtros por edição.
- Consulta de detalhes.
- Referências de origem.
- Gerenciamento de versões.
- Importação de novos conteúdos.
- Atualização de registros.

### 3.3. Separação entre conteúdo e personagem

Uma ficha não deve depender de uma consulta externa para conseguir exibir suas informações.

Quando um personagem utilizar uma magia, característica ou equipamento, a aplicação deverá armazenar informações suficientes para preservar a ficha mesmo se o conteúdo original mudar ou deixar de existir.

A ficha poderá manter:
- Identificador do conteúdo.
- Nome.
- Origem.
- Edição.
- Versão.
- Dados necessários para sua apresentação.

Isso evita que uma atualização do compêndio altere silenciosamente personagens existentes.

---

## 4. RAG — Retrieval-Augmented Generation

### 4.1. Objetivo

Adicionar um assistente capaz de consultar documentos e regras de D&D, recuperando informações relevantes e utilizando um modelo de linguagem local para elaborar respostas.

O RAG será opcional.

A consulta estruturada ao conteúdo não depende dele.

### 4.2. Quando utilizar RAG

O RAG será útil para:

- Explicar regras.
- Interpretar habilidades.
- Comparar características.
- Explicar diferenças entre edições.
- Sugerir combinações de habilidades.
- Consultar documentos em linguagem natural.
- Ajudar na criação de personagens.
- Responder perguntas contextuais sobre regras.

Não será responsável por:
- Calcular atributos.
- Determinar bônus de proficiência.
- Aplicar automaticamente progressões.
- Validar regras mecanicamente.
- Substituir o código determinístico da aplicação.

Os cálculos continuam sendo responsabilidade do TypeScript.

### 4.3. Arquitetura do RAG

Fluxo de ingestão:

1. Obter documentos autorizados.
2. Extrair o texto.
3. Dividir os documentos em trechos (*chunking*).
4. Associar metadados.
5. Gerar embeddings.
6. Armazenar os trechos e vetores.
7. Indexar para pesquisa.

Fluxo de consulta:

1. Usuário envia uma pergunta.
2. O modelo de embeddings transforma a pergunta em vetor.
3. O sistema recupera documentos relevantes.
4. A busca textual complementa a busca semântica.
5. Os resultados são filtrados por edição, fonte e categoria.
6. Os trechos são enviados ao LLM.
7. O modelo elabora a resposta.
8. A interface apresenta a resposta e suas referências.

### 4.4. Busca híbrida

Recomenda-se combinar:

- Busca vetorial: encontra informações semanticamente relacionadas.
- Busca textual: encontra termos exatos, nomes de habilidades e expressões.
- Metadados: filtram por edição, fonte, categoria e versão.

Isso é particularmente importante em D&D, pois nomes próprios, termos mecânicos e expressões específicas precisam ser recuperados com precisão.

### 4.5. Armazenamento vetorial

A primeira opção deve ser SQLite com a extensão sqlite-vec.

Vantagens:
- Mantém o armazenamento local.
- Não exige outro servidor de banco.
- Permite guardar dados estruturados e vetores no mesmo ambiente.
- Evita introduzir PostgreSQL antes de existir necessidade.

A busca vetorial deverá ficar isolada em um módulo próprio, para facilitar uma eventual substituição da tecnologia.

Observação: sqlite-vec é uma tecnologia em desenvolvimento. A estabilidade, o desempenho e a compatibilidade devem ser avaliados antes de adotá-la como dependência definitiva.

---

## 5. Modelos locais e Ollama

### 5.1. Objetivo

Executar o RAG sem depender de APIs comerciais ou custos recorrentes por requisição.

O Ollama será responsável por disponibilizar os modelos locais.

### 5.2. Hardware de referência

Configuração conhecida do desktop:

- Processador: Ryzen 7 3800X.
- GPU: RTX 2060 6 GB.
- RAM: 16 GB.

Esse hardware permite experimentar RAG local, mas impõe limitações ao tamanho dos modelos e à velocidade de inferência.

### 5.3. Modelos disponíveis

Modelos já instalados:

| Modelo | Uso proposto |
|---|---|
| Qwen 3.5 9B | Primeira opção de geração |
| Gemma 4 12B | Modelo alternativo para testes |
| Llama 3.1 8B | Alternativa de comparação |

A primeira recomendação é testar o Qwen 3.5 9B.

Entretanto, seu tamanho excede a VRAM disponível na RTX 2060. O Ollama poderá distribuir o processamento entre GPU e RAM, mas a velocidade dependerá da quantidade de camadas efetivamente carregadas na GPU e da memória disponível.

Caso o desempenho seja insuficiente, testar modelos menores e quantizados, na faixa de 3B a 4B.

### 5.4. Embeddings

Modelo recomendado inicialmente:

`qwen3-embedding:0.6b`

Instalação:

```bash
ollama pull qwen3-embedding:0.6b
```

Responsabilidade:
- Gerar embeddings dos documentos.
- Gerar embeddings das perguntas.
- Permitir busca semântica.

Alternativa para comparação: `embeddinggemma`.

### 5.5. Administração de memória

Não é necessário manter todos os modelos carregados simultaneamente.

Estratégia:
- Gerar embeddings durante a ingestão.
- Descarregar o modelo de embeddings quando não estiver sendo utilizado.
- Carregar o LLM somente durante as consultas.
- Limitar o tamanho dos documentos recuperados.
- Controlar o contexto enviado ao modelo.
- Processar a ingestão em lotes.

### 5.6. Qualidade esperada

O sistema não deve ser tratado como substituto de modelos comerciais avançados.

A qualidade dependerá de:
- Qualidade dos documentos.
- Extração correta.
- Chunking.
- Metadados.
- Recuperação dos trechos.
- Prompt.
- Capacidade do modelo local.

O RAG deve ser avaliado com um conjunto de perguntas reais de D&D, comparando a precisão das respostas e a qualidade das referências.

---

## 6. SQLite como banco inicial

A recomendação continua sendo SQLite.

Mesmo com a integração de conteúdo e RAG, não existe uma obrigação técnica de migrar imediatamente para PostgreSQL.

O banco poderá armazenar:
- Personagens.
- Conteúdos estruturados.
- Fontes e versões.
- Documentos.
- Metadados.
- Trechos de documentos.
- Embeddings, utilizando a extensão apropriada.

### 6.1. Organização

Separar logicamente:
- Dados dos personagens.
- Conteúdo estruturado.
- Documentos e trechos.
- Índices de pesquisa.
- Embeddings.

Não é necessário criar bancos independentes para cada módulo.

### 6.2. Concorrência

No cenário de um usuário e dois dispositivos, SQLite é adequado desde que apenas uma instância do servidor da aplicação manipule diretamente o banco.

Os dispositivos clientes devem acessar o servidor por HTTP, e não abrir o arquivo SQLite diretamente.

Evitar:
- Compartilhar o arquivo SQLite por SMB ou NFS para acesso simultâneo.
- Permitir que múltiplos computadores escrevam diretamente no mesmo arquivo.
- Colocar o banco em uma pasta sincronizada por serviços de nuvem enquanto está em uso.

Usar transações, backups consistentes e tratamento de concorrência.

---

## 7. Possível migração para PostgreSQL

A migração não deve acontecer por antecipação.

PostgreSQL será considerado quando houver uma necessidade real que justifique a mudança.

### 7.1. Quando considerar

- Múltiplos usuários simultâneos.
- Aumento significativo de gravações concorrentes.
- Necessidade de múltiplos serviços acessarem os mesmos dados.
- Necessidade de recursos avançados de banco.
- Limitações práticas da estratégia de busca vetorial em SQLite.
- Crescimento que justifique uma infraestrutura de banco servidor.

### 7.2. Benefícios

- Melhor gerenciamento de concorrência.
- Recursos avançados de consulta.
- Controle de acesso mais sofisticado.
- Extensão pgvector.
- Possibilidade de consolidar conteúdo, personagens e vetores em um banco servidor.
- Maior flexibilidade para aplicações multiusuário.

### 7.3. Estratégia de migração

Para evitar reescrita:

1. Manter o acesso ao banco centralizado em serviços/repositórios.
2. Não espalhar SQL diretamente pela interface.
3. Definir contratos e tipos independentes do banco.
4. Manter os dados JSON versionados.
5. Isolar a implementação da busca vetorial.
6. Criar scripts de migração e validação.
7. Comparar os dados após a migração.

O PostgreSQL poderá utilizar JSONB para manter a estrutura flexível das fichas.

O pgvector poderá substituir a solução vetorial utilizada em SQLite.

### 7.4. Prisma

Caso a migração ocorra, Prisma poderá ser considerado para facilitar a modelagem e o acesso ao PostgreSQL.

Não é obrigatório introduzi-lo antecipadamente.

---

## 8. Infraestrutura: servidor doméstico

### 8.1. Objetivo

Transformar um laptop antigo em um servidor doméstico permanente para hospedar o D&D Character Creator.

A intenção é permitir que a aplicação continue disponível independentemente de o desktop principal estar ligado.

Esse servidor não precisa executar modelos de IA.

### 8.2. Responsabilidades

O laptop servidor ficará responsável por:

- Hospedar a aplicação Next.js.
- Executar o backend.
- Armazenar o banco SQLite.
- Armazenar os documentos importados.
- Disponibilizar o Content Engine.
- Disponibilizar os serviços de consulta.
- Realizar backups.
- Permitir acesso pelos dispositivos autorizados.

### 8.3. Hardware

O laptop ainda precisa ser avaliado.

Critérios:
- Processador compatível com Node.js.
- RAM suficiente para o sistema operacional e aplicação.
- Armazenamento confiável.
- Conexão de rede estável.
- Possibilidade de permanecer ligado por longos períodos.

Não é necessário possuir GPU dedicada.

A quantidade de RAM, geração do processador e tipo de armazenamento determinarão a viabilidade.

### 8.4. Sistema operacional

Opções recomendadas:

- Debian.
- Ubuntu Server.

A escolha deve priorizar estabilidade, baixo consumo de recursos e facilidade de manutenção.

### 8.5. Componentes

| Componente | Responsabilidade |
|---|---|
| Debian ou Ubuntu Server | Sistema operacional |
| Node.js | Runtime da aplicação |
| Next.js | Aplicação web |
| SQLite | Persistência |
| Caddy | Proxy reverso e HTTPS |
| Tailscale | Acesso remoto privado |
| Docker Compose | Opcional, para organização dos serviços |

Docker Compose é opcional. Não é necessário containerizar tudo se isso tornar a manutenção mais complicada.

---

## 9. Desktop como serviço opcional de IA

O desktop principal continuará sendo o equipamento responsável pela execução dos modelos locais.

Ele não será necessário para o funcionamento básico do Sheet Maker.

### 9.1. Responsabilidades

- Executar Ollama.
- Executar modelos de embeddings.
- Executar o LLM.
- Processar consultas RAG.
- Realizar ingestão e indexação quando necessário.

### 9.2. Comunicação

A aplicação hospedada no laptop poderá encaminhar consultas para um serviço de IA executado no desktop.

Fluxo:

1. Usuário acessa o Sheet Maker.
2. O servidor recebe a pergunta.
3. O servidor identifica que a consulta exige IA.
4. O serviço local de IA é acionado, se estiver disponível.
5. O resultado é devolvido à aplicação.

Se o desktop estiver desligado, o Sheet Maker deverá continuar funcionando.

A interface deve informar que o assistente de IA está indisponível, sem impedir o uso das demais funcionalidades.

### 9.3. Segurança

Não expor diretamente a API do Ollama à internet.

A comunicação deve ocorrer por uma rede privada, como Tailscale, com autenticação e restrições de acesso apropriadas.

Também é importante que o serviço de IA não seja tratado como uma dependência confiável: falhas e indisponibilidade precisam ser previstas.

---

## 10. Acesso remoto

### 10.1. Objetivo

Permitir que o usuário acesse o Sheet Maker pelo laptop de uso diário e pelo desktop, inclusive fora da rede doméstica.

### 10.2. Tailscale

Recomendação inicial: Tailscale.

Ele cria uma rede privada entre dispositivos autorizados, evitando a necessidade de expor diretamente o servidor doméstico à internet.

Benefícios:
- Acesso remoto.
- Comunicação privada.
- Menor necessidade de configuração de roteador.
- Integração com diferentes sistemas operacionais.

### 10.3. Segurança

- Restringir o acesso aos dispositivos autorizados.
- Utilizar HTTPS.
- Não expor o banco SQLite.
- Não expor a API do Ollama.
- Manter o sistema operacional atualizado.
- Criar backups externos ao servidor.
- Não depender exclusivamente do Tailscale como mecanismo de backup ou recuperação.

---

## 11. Backup e recuperação

Como o servidor doméstico será responsável por centralizar os dados, backup é obrigatório.

Estratégia recomendada:

- Backup automático diário do banco.
- Backup dos documentos importados.
- Backup das configurações importantes.
- Cópia periódica para outro dispositivo ou armazenamento externo.
- Testes ocasionais de restauração.

Utilizar mecanismos consistentes de backup do SQLite, como sua API de backup ou procedimento apropriado com o banco em uso.

Não confiar apenas em uma cópia manual do arquivo enquanto existem gravações acontecendo.

O objetivo é evitar que a falha do laptop resulte na perda dos personagens e documentos.

---

## 12. Arquitetura geral da expansão

```text
                   INTERNET / REDE PRIVADA
                            │
                            ▼
                 Laptop antigo — Servidor
                            │
                 ┌──────────┴──────────┐
                 │                     │
                 ▼                     ▼
             Next.js                SQLite
                 │                     │
                 ▼                     ├── Personagens
            Content Engine             ├── Conteúdo
                 │                     ├── Documentos
                 │                     └── Metadados
                 │
                 ▼
          Serviço de consulta RAG
                 │
                 ▼
          Desktop principal
                 │
                 ▼
               Ollama
                 │
          ┌──────┴──────┐
          ▼             ▼
      Embeddings       LLM
```

O fluxo de consulta RAG precisará acessar a recuperação dos documentos e o modelo de linguagem. Dependendo da distribuição dos serviços, a busca vetorial poderá ficar no servidor ou ser executada em outro serviço. A decisão deve priorizar a simplicidade e evitar transferência desnecessária de documentos.

---

## 13. Ordem sugerida de implementação

A expansão não deve ser desenvolvida de uma só vez.

### Fase 1 — Content Engine
- Definir formato interno de conteúdo.
- Implementar importador.
- Normalizar dados.
- Implementar consultas.
- Integrar conteúdo à ficha.

### Fase 2 — Infraestrutura doméstica
- Avaliar laptop antigo.
- Instalar sistema operacional.
- Preparar ambiente Node.js.
- Hospedar Next.js.
- Configurar SQLite.
- Testar acesso pelos dois dispositivos.

### Fase 3 — Acesso remoto e backup
- Configurar Tailscale.
- Configurar HTTPS.
- Implementar backups.
- Testar recuperação.
- Validar disponibilidade.

### Fase 4 — RAG
- Preparar documentos.
- Implementar extração e chunking.
- Gerar embeddings.
- Implementar armazenamento vetorial.
- Implementar busca híbrida.
- Integrar Ollama.
- Criar interface do assistente.

### Fase 5 — Serviço de IA distribuído
- Preparar comunicação entre servidor e desktop.
- Implementar verificação de disponibilidade.
- Encaminhar consultas.
- Tratar falhas.
- Testar funcionamento com o desktop desligado.

### Fase 6 — Avaliação e eventual migração
- Avaliar desempenho do SQLite.
- Avaliar qualidade da recuperação.
- Avaliar concorrência.
- Identificar gargalos reais.
- Migrar para PostgreSQL somente se necessário.

---

## 14. Critérios para considerar a expansão concluída

- Conteúdo estruturado pode ser importado e consultado.
- Fontes e edições são identificadas.
- A ficha pode utilizar informações importadas.
- O servidor doméstico mantém a aplicação disponível.
- Os dois dispositivos acessam a mesma instância.
- Os dados são persistidos corretamente.
- Backups podem ser restaurados.
- O RAG responde com base em documentos recuperados.
- As respostas apresentam referências.
- A aplicação continua funcional quando o desktop está desligado.
- A IA não interfere nos cálculos determinísticos.

---

## 15. Decisões finais

| Área | Decisão |
|---|---|
| Integração 5eTools | Importação e normalização de dados |
| Conteúdo | Base estruturada e versionada |
| Licenciamento | Priorizar fontes autorizadas, especialmente SRD |
| RAG | Opcional |
| Embeddings | Qwen3-Embedding 0.6B como primeira opção |
| LLM | Qwen 3.5 9B como primeiro teste |
| Execução da IA | Ollama local |
| Banco inicial | SQLite |
| Busca vetorial inicial | sqlite-vec, após avaliação |
| Banco futuro | PostgreSQL, se necessário |
| Busca vetorial futura | pgvector |
| Servidor | Laptop antigo |
| Sistema operacional | Debian ou Ubuntu Server |
| Acesso remoto | Tailscale |
| Proxy reverso | Caddy |
| Backup | Automático e externo ao servidor |

---

## 16. Diretriz arquitetural fundamental

Este documento representa uma expansão opcional do D&D Character Creator.

O projeto principal deve continuar sendo independente e funcional sem:
- 5eTools.
- RAG.
- Ollama.
- PostgreSQL.
- Servidor doméstico.
- Acesso remoto.

A integração de conteúdo pode ser implementada sem inteligência artificial.

A inteligência artificial pode ser adicionada sem substituir as regras implementadas em código.

O SQLite pode permanecer como banco principal enquanto atender às necessidades.

O PostgreSQL só deve ser introduzido quando houver justificativa técnica concreta.

**Resultado esperado:** transformar o Sheet Maker em uma plataforma pessoal de criação e consulta de personagens, com conteúdo estruturado, assistência por IA local e infraestrutura própria, mantendo baixo custo e evitando dependências comerciais.