# Consultas e índices - versão operacional inicial

## Estado

Este documento registra as decisões necessárias para a primeira funcionalidade de
cadastro e consulta. Ele **não substitui o modelo conceitual nem o modelo lógico
NoSQL acadêmico**, que ainda serão produzidos nas Etapas 2 e 3.

## Documento `applications`

Campos implementados inicialmente:

| Campo | Tipo | Finalidade |
| --- | --- | --- |
| `_id` | ObjectId | Identificador gerado pelo MongoDB |
| `internalCode` | string | Código curto e único da aplicação |
| `name` | string | Nome apresentado no catálogo |
| `description` | string opcional | Problema ou finalidade da aplicação |
| `platform` | string enumerada | Plataforma low-code |
| `team` | string | Equipe responsável |
| `owner` | string ou null | Pessoa responsável |
| `status` | string enumerada | Situação no ciclo de vida |
| `criticality` | string enumerada | Criticidade de negócio |
| `environments` | array de subdocumentos | Ambientes pertencentes à aplicação |
| `connectors` | array de subdocumentos | Conectores e fontes de dados utilizados |
| `governanceReviews` | array de subdocumentos | Histórico das revisões de governança |
| `createdAt` | date | Momento do cadastro |
| `updatedAt` | date | Última atualização |

Versões ainda não foram adicionadas. A decisão definitiva de embutir ou referenciar
o histórico de versões será tomada durante a modelagem lógica, com base nas
consultas completas.

### Subdocumentos `environments`

Cada item do array possui `_id`, `type`, `url`, `status`, `notes` e `createdAt`. O
ambiente foi embutido operacionalmente porque pertence a uma única aplicação, há no
máximo quatro tipos conhecidos e a consulta de detalhes precisa carregar aplicação
e ambientes em conjunto. Essa é uma decisão operacional inicial, ainda sujeita à
validação formal na Etapa 3.

### Subdocumentos `connectors`

Cada item possui `_id`, chave normalizada interna, nome, categoria, referência
opcional ao `_id` de um ambiente, indicador de dados sensíveis, observações e data de
cadastro. O conector foi embutido porque pertence ao agregado da aplicação e precisa
ser exibido junto aos detalhes. A referência interna evita duplicar os dados do
ambiente dentro de cada conector.

### Subdocumentos `governanceReviews`

Cada revisão possui `_id`, data, responsável, resultado, próxima data, lista de
problemas, observações e data de criação. As revisões foram embutidas nesta versão
porque ocorrem com baixa frequência e são consultadas com os detalhes da aplicação.
Cada submissão acrescenta um novo registro ao histórico. A situação de vencimento é
calculada pelo backend a partir de `nextReviewAt`, sem armazenar um valor derivado.

## Validações atuais

- código interno, nome, plataforma, equipe, situação, criticidade e datas são
  obrigatórios;
- código interno é normalizado para letras maiúsculas;
- situação, plataforma e criticidade aceitam somente valores conhecidos;
- aplicações em produção precisam de responsável;
- uma aplicação pode ter no máximo um ambiente de cada tipo;
- tipos e situações de ambiente aceitam somente os valores conhecidos;
- URLs de ambiente, quando informadas, precisam usar HTTP ou HTTPS;
- conectores exigem nome, categoria e indicação sobre dados sensíveis;
- um ambiente selecionado precisa pertencer à mesma aplicação;
- o mesmo nome de conector não pode se repetir no mesmo ambiente ou escopo
  compartilhado;
- a data da revisão não pode estar no futuro;
- a próxima revisão precisa ocorrer depois da revisão atual;
- revisões com ação necessária precisam registrar ao menos um problema;
- documentos fora dos tipos definidos são rejeitados pelo próprio MongoDB.

A regra de responsável em produção é validada pelo backend. As regras estruturais e
os valores enumerados também são validados no SGBD.

## Consultas implementadas

1. Listar as aplicações mais recentes.
2. Pesquisar por código, nome, equipe, responsável ou nome de conector.
3. Filtrar por plataforma.
4. Filtrar por situação.
5. Combinar plataforma e situação.
6. Consultar uma aplicação, seus ambientes, conectores e revisões pelo identificador.
7. Identificar no histórico revisões cuja próxima data já venceu.

A listagem está limitada a 100 resultados nesta primeira versão.

O cadastro de ambiente usa `findOneAndUpdate` com um filtro que rejeita atomicamente
outro subdocumento do mesmo tipo. Como a operação sempre localiza primeiro a
aplicação por `_id` e o array tem no máximo quatro itens, não foi criado um índice
multikey apenas para `environments.type` nesta etapa.

O cadastro de conector também usa `findOneAndUpdate`: o filtro verifica de forma
atômica a aplicação, o ambiente escolhido e a ausência do mesmo nome normalizado no
mesmo escopo. A pesquisa por nome do conector usa expressão regular enquanto o
volume é pequeno; um índice multikey específico será avaliado quando o padrão de
busca exata e as agregações do dashboard forem definidos.

## Índices

### `uq_applications_internal_code`

Índice único em `internalCode`. Garante no próprio banco que duas aplicações não
possuam o mesmo código.

### `idx_applications_platform_status`

Índice composto em `platform` e `status`, seguindo os filtros usados pelo catálogo.

### `idx_applications_team`

Índice simples em `team`, criado porque consultas por equipe fazem parte dos
requisitos aprovados. A pesquisa textual atual usa expressão regular e será revista
quando volume e padrões de consulta forem refinados.

## Acesso ao banco

O arquivo `backend/src/repositories/application-repository.ts` chama diretamente os
métodos do driver oficial: `insertOne`, `find`, `sort`, `limit` e `createIndexes`.
Os fluxos de ambientes, conectores e revisões acrescentam `findOne`,
`findOneAndUpdate`, `updateMany` e `countDocuments`. Não há ORM, ODM ou biblioteca
intermediária.
