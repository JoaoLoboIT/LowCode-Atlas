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

O histórico de versões usa uma coleção separada, descrita abaixo. A decisão será
reavaliada e formalizada durante a modelagem lógica acadêmica.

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

## Coleção `application_versions`

Cada documento referencia a aplicação por `applicationId` e armazena número da
versão, data, responsável, resumo e uma fotografia de configuração. A fotografia
copia os dados gerais, ambientes e conectores existentes no instante do cadastro.

A coleção é separada porque o histórico cresce independentemente e suas fotografias
podem ser maiores que os dados operacionais. A API oferece apenas inserção e consulta:
não existem rotas de alteração ou exclusão, preservando a imutabilidade exigida pela
regra de negócio.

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
8. Consultar as versões de uma aplicação em ordem cronológica inversa.
9. Consultar a fotografia de ambientes e conectores preservada em cada versão.
10. Calcular totais, distribuições por plataforma e situação e os conectores mais
    utilizados para o dashboard.
11. Priorizar aplicações sem revisão, com revisão vencida, com ação necessária ou
    que utilizem conectores sensíveis.
12. Filtrar o catálogo por equipe, tipo de ambiente, nome de conector e criticidade.
13. Ordenar as aplicações por cadastro, atualização ou nome.

A listagem está limitada a 100 resultados nesta primeira versão.

A edição dos dados principais usa `findOneAndUpdate` e altera somente os campos
validados do cadastro. Arrays embutidos e datas de criação são preservados; apenas
`updatedAt` é renovado. O índice único continua protegendo o código interno quando ele
é alterado.

O cadastro de ambiente usa `findOneAndUpdate` com um filtro que rejeita atomicamente
outro subdocumento do mesmo tipo. Como a operação sempre localiza primeiro a
aplicação por `_id` e o array tem no máximo quatro itens, não foi criado um índice
multikey apenas para `environments.type` nesta etapa.

O cadastro de conector também usa `findOneAndUpdate`: o filtro verifica de forma
atômica a aplicação, o ambiente escolhido e a ausência do mesmo nome normalizado no
mesmo escopo. A pesquisa por nome do conector usa expressão regular enquanto o
volume é pequeno; um índice multikey específico será avaliado quando o padrão de
busca exata e as agregações do dashboard forem definidos.

Os filtros por ambiente e conector percorrem arrays pequenos e limitados dentro do
documento da aplicação. Nesta escala de demonstração, não foram adicionados índices
multikey separados. Essa decisão evita índices sem necessidade comprovada e deverá
ser reavaliada na modelagem lógica com o volume e as consultas finais.

O dashboard usa uma agregação com `$facet`, permitindo calcular em uma passagem os
totais globais, as distribuições e o ranking de conectores. Os arrays de conectores
são abertos com `$unwind` e agrupados com `$group`. A quantidade de conectores
sensíveis representa ocorrências cadastradas, enquanto a quantidade de aplicações
que precisam de atenção conta cada aplicação apenas uma vez.

O backend calcula o indicador com base na revisão mais recente e nos conectores da
aplicação. Revisão vencida, resultado `action-required` ou conector sensível sem
observação geram atenção alta. Ausência de revisão ou conector sensível documentado
geram atenção média. Essa fórmula é operacional e provisória; deverá ser validada na
modelagem e com o professor. As métricas são globais e independem dos filtros atuais
do catálogo.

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

### `uq_application_versions_number`

Índice único composto em `applicationId` e `version`. Impede que a mesma aplicação
tenha dois registros com o mesmo número de versão.

### `idx_application_versions_history`

Índice composto em `applicationId` e `releasedAt` decrescente, seguindo a consulta do
histórico de uma aplicação.

## Acesso ao banco

O arquivo `backend/src/repositories/application-repository.ts` chama diretamente os
métodos do driver oficial: `insertOne`, `find`, `sort`, `limit` e `createIndexes`.
Os fluxos de ambientes, conectores e revisões acrescentam `findOne`,
`findOneAndUpdate`, `updateMany` e `countDocuments`. O dashboard acrescenta
`aggregate`, `$facet`, `$group` e `$unwind`. Não há ORM, ODM ou biblioteca
intermediária.
