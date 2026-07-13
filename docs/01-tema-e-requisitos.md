# Etapa 1 - Tema e requisitos

## Estado do documento

- Tema aprovado: sim
- Escopo funcional inicial aprovado: sim
- Integrantes e matrículas: PENDENTE DE PREENCHIMENTO PELO ALUNO
- Stack tecnológica: aprovada e registrada em `docs/02-decisoes-tecnicas.md`
- Modelo conceitual: ainda não iniciado
- Modelo lógico NoSQL: ainda não iniciado

## Identificação

**Nome do sistema:** LowCode Atlas

**Desenvolvimento:** nomes completos e matrículas ainda não informados.

## Sobre o projeto

O LowCode Atlas será um sistema web full stack para catalogar e acompanhar as
aplicações low-code utilizadas por uma empresa genérica. Sua finalidade é oferecer
uma visão centralizada, simples e intuitiva sobre as aplicações existentes, as
plataformas em que foram construídas, seus responsáveis, ambientes, conectores,
revisões de governança e versões.

O sistema não será uma plataforma de desenvolvimento low-code e não executará as
aplicações cadastradas. Ele funcionará como um catálogo de governança para ajudar
equipes a localizar aplicações, compreender suas configurações e identificar
pendências básicas.

## Problema real

Empresas que adotam soluções low-code podem acumular aplicações em plataformas e
ambientes diferentes. Sem um catálogo centralizado, torna-se difícil saber quais
aplicações existem, quem é responsável por elas, quais conectores utilizam, se estão
em produção e quando foram revisadas pela última vez.

O LowCode Atlas busca reduzir essa falta de visibilidade por meio de cadastro,
pesquisa, acompanhamento de revisões e consulta ao histórico das aplicações.

## Usuários

Na primeira versão, o sistema será utilizado por um perfil administrativo capaz de
cadastrar, editar e consultar todas as informações. Esse perfil representa pessoas
como:

- desenvolvedores low-code;
- líderes técnicos;
- responsáveis pela governança das plataformas;
- integrantes de equipes de suporte.

Autenticação e controle detalhado de permissões não fazem parte do escopo inicial.

## Funcionalidades aprovadas

### 1. Dashboard

Apresentar uma visão resumida com:

- total de aplicações;
- distribuição por plataforma;
- quantidade de aplicações em produção;
- aplicações com risco alto;
- revisões pendentes;
- conectores mais utilizados.

### 2. Cadastro e manutenção de aplicações

Permitir inserir e editar:

- nome, identificador interno e descrição;
- plataforma low-code;
- equipe e responsável;
- situação da aplicação;
- criticidade;
- ambientes utilizados;
- conectores e fontes de dados;
- informações específicas da plataforma.

### 3. Catálogo e pesquisa

Permitir:

- listar as aplicações;
- pesquisar por nome;
- filtrar por plataforma, equipe, ambiente, situação e risco;
- ordenar os resultados;
- abrir os detalhes de uma aplicação.

### 4. Detalhes da aplicação

Reunir em uma única página:

- informações gerais;
- responsável e equipe;
- ambientes e suas configurações;
- conectores e fontes de dados;
- informações específicas da plataforma;
- situação de governança;
- histórico de versões e alterações.

### 5. Revisões de governança

Permitir registrar:

- data da revisão;
- responsável pela revisão;
- resultado;
- observações;
- próxima data de revisão;
- problemas encontrados.

O sistema deverá destacar aplicações com revisão vencida ou sem responsável quando
este for obrigatório.

### 6. Histórico de versões

Permitir registrar versões de uma aplicação e preservar uma fotografia resumida de
sua configuração no momento do registro. O histórico será usado para consultar as
mudanças relevantes ocorridas ao longo do tempo.

## Dados que precisam ser armazenados

- aplicações low-code;
- plataformas;
- equipes e responsáveis;
- ambientes e configurações por ambiente;
- conectores e fontes de dados;
- informações específicas de cada plataforma;
- revisões de governança;
- problemas encontrados nas revisões;
- versões e fotografias históricas da configuração.

A definição exata de agregados, referências, identificadores e índices pertence à
Etapa 3 e ainda não está decidida.

## Regras de negócio iniciais

1. Toda aplicação deve possuir nome, identificador interno, plataforma, equipe
   responsável e criticidade.
2. O identificador interno de uma aplicação deve ser único.
3. Uma aplicação pode estar presente em vários ambientes.
4. Cada ambiente pode possuir configurações e conectores diferentes.
5. Uma aplicação em produção deve possuir um responsável.
6. Versões registradas no histórico não podem ser alteradas.
7. Uma revisão cuja próxima data já passou gera uma pendência.
8. Aplicações arquivadas permanecem disponíveis para consulta histórica, mas não
   são consideradas ativas.
9. O uso de conectores sensíveis deve ser considerado na situação de governança da
   aplicação.

## Indicador simples de atenção

Para manter a solução intuitiva, foi implementada uma primeira fórmula operacional.
Ela é uma **decisão técnica provisória**, não uma exigência expressa do enunciado:

- **sem destaque:** nenhuma pendência foi identificada;
- **médio:** aplicação ainda sem revisão ou com conector sensível documentado;
- **alto:** revisão vencida, última revisão com ação necessária ou uso de
  conector sensível sem justificativa nas observações.

O indicador ajuda o usuário a priorizar revisões; não pretende representar uma
análise formal de segurança.

## Inserções exigidas pela interface

A interface web deverá permitir, no mínimo:

- cadastrar uma aplicação e suas informações principais;
- adicionar ambientes e conectores à aplicação;
- registrar uma revisão de governança;
- registrar uma nova versão da aplicação.

## Consultas prioritárias

A interface web deverá permitir responder, no mínimo:

1. Quais aplicações estão cadastradas?
2. Quais aplicações pertencem a determinada plataforma, equipe, ambiente ou
   situação?
3. Quais aplicações utilizam determinado conector?
4. Quais aplicações estão em produção?
5. Quais aplicações possuem revisão vencida ou situação de atenção alta?
6. Como a configuração de uma aplicação mudou entre suas versões registradas?
7. Quantas aplicações existem por plataforma e situação?
8. Quais são os conectores mais utilizados?

Essas consultas orientarão a comparação dos modelos NoSQL e a futura definição dos
índices.

## Justificativa inicial para NoSQL

Aplicações construídas em plataformas low-code diferentes podem possuir metadados e
configurações heterogêneos. Ambientes, conectores e campos específicos variam entre
plataformas e podem evoluir com o tempo. Além disso, o sistema precisa preservar
fotografias de versões anteriores.

O MongoDB orientado a documentos foi aprovado porque permite representar estruturas
agregadas e campos variáveis, mantendo juntos dados normalmente consultados em
conjunto. A modelagem lógica definitiva ainda será produzida na Etapa 3, quando as
decisões de dados embutidos, referências, índices e consistência serão justificadas
com base nas consultas e nas restrições do enunciado.

## Fora do escopo inicial

- integração automática com Power Platform, Sydle One ou outras plataformas;
- importação automática de aplicações;
- execução ou edição visual de aplicações low-code;
- autenticação corporativa e permissões complexas;
- envio de e-mails ou notificações externas;
- inteligência artificial;
- análise avançada em grafo;
- uso de dados reais ou confidenciais de empresas.

Os dados utilizados na demonstração serão fictícios e seguros.

## Restrições acadêmicas aplicáveis

Estas são exigências expressas do enunciado oficial:

- resolver uma situação real usando um SGBD não relacional adequado ao domínio;
- oferecer interface desenvolvida na linguagem escolhida para inserir e consultar
  dados;
- não utilizar linha de comando ou aplicativo administrativo como interface final;
- comunicar-se diretamente com o SGBD, sem ORM, API intermediária ou biblioteca de
  abstração de terceiros;
- utilizar no acesso ao banco apenas driver ou biblioteca fornecida pelo próprio
  SGBD não relacional;
- apresentar complexidade suficiente para uma solução significativa.

## Decisões pendentes

- nomes completos e matrículas dos integrantes;
- validação acadêmica da fórmula operacional do indicador de atenção;
- confirmação do professor sobre a interpretação da API HTTP própria entre
  frontend e backend;
- modelo conceitual e sua ferramenta;
- modelo lógico NoSQL, validações e índices.
