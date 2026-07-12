# Decisões técnicas

## Estado do documento

- Stack aprovada pelo aluno: 12/07/2026
- Implementação iniciada: não
- Dependências instaladas: não
- Modelo lógico definitivo: ainda não definido

## Stack aprovada

| Área | Escolha |
| --- | --- |
| Frontend | React com TypeScript e Vite |
| Backend | Node.js 24 LTS, TypeScript e Express 5 |
| API da aplicação | HTTP REST criada pelo próprio projeto |
| SGBD | MongoDB Community Server 8.0 local |
| Modelo NoSQL | Orientado a documentos |
| Acesso ao banco | Driver oficial `mongodb` 7.x para Node.js |
| Gerenciador de pacotes | npm |
| Testes | Vitest e integração da API usando recursos nativos do Node.js |
| IDE principal | VS Code |
| Versionamento | Git e GitHub |
| Inspeção auxiliar do banco | MongoDB Compass, opcional |

As versões exatas das dependências serão gravadas nos arquivos de lock durante a
criação dos projetos. Não serão usadas dependências com acesso indireto ao banco.

## Fluxo da aplicação

```text
Navegador
   |
   | HTTP/JSON
   v
Frontend React
   |
   | HTTP/JSON para a API criada no projeto
   v
Backend Node.js + Express
   |
   | acesso direto pelo driver oficial mongodb
   v
MongoDB Community Server local
```

O MongoDB Compass poderá inspecionar o banco durante o desenvolvimento, mas nunca
será a interface de uso ou de demonstração avaliada. Inserções e consultas serão
feitas pela aplicação web.

## Por que TypeScript de ponta a ponta

- permite usar a mesma linguagem no frontend e no backend;
- reduz a quantidade de ferramentas que o aluno precisa aprender;
- ajuda a detectar incompatibilidades nos dados durante o desenvolvimento;
- possui bom suporte no VS Code;
- facilita explicar e acompanhar o caminho dos dados da tela até o banco.

O Node.js 24 foi escolhido por ser uma versão LTS. O Node.js recomenda versões LTS
para aplicações de produção. A documentação oficial pode ser consultada em
[Node.js Releases](https://nodejs.org/en/about/previous-releases).

## Por que React com Vite

O React permite dividir a interface em componentes reutilizáveis, adequados para o
dashboard, formulário, catálogo e detalhes da aplicação. O Vite oferece um projeto
pequeno, servidor de desenvolvimento rápido e template oficial `react-ts`.

Fontes oficiais:

- [React com TypeScript](https://react.dev/learn/typescript)
- [Guia do Vite](https://vite.dev/guide/)

Não será adotada inicialmente uma biblioteca visual grande. Componentes e estilos
serão implementados de forma simples para preservar o aprendizado e evitar uma
interface genérica ou difícil de personalizar.

## Por que Express 5

O Express será usado apenas para receber requisições HTTP, organizar rotas e retornar
JSON. Ele não acessa nem modela o banco. Sua API pequena é adequada para um projeto
acadêmico e permite que a comunicação direta pelo driver oficial fique visível no
código.

Fonte oficial: [Instalação do Express 5](https://expressjs.com/en/5x/starter/installing/).

## Por que MongoDB

O domínio reúne aplicações de plataformas diferentes. Cada plataforma pode possuir
campos específicos, e cada aplicação agrega ambientes, conectores, revisões e
fotografias de versões. O modelo orientado a documentos é adequado para essas
estruturas heterogêneas e aninhadas.

O MongoDB também permite validação de esquema no próprio SGBD. Assim, a flexibilidade
não obriga o projeto a aceitar documentos inválidos. A definição de documentos
embutidos, referências, coleções, validações e índices será feita na Etapa 3, guiada
pelas consultas prioritárias.

Fontes oficiais:

- [Driver oficial do MongoDB para Node.js](https://www.mongodb.com/docs/drivers/node/current/)
- [Bancos, coleções e documentos](https://www.mongodb.com/docs/drivers/node/current/databases-collections/)
- [Validação de esquema](https://www.mongodb.com/docs/manual/core/schema-validation/)
- [Referências em modelos MongoDB](https://www.mongodb.com/docs/manual/data-modeling/referencing/)

## Acesso direto e restrições do enunciado

O backend usará somente o pacote oficial `mongodb`, instanciando `MongoClient` e
chamando diretamente operações como `insertOne`, `find`, `aggregate` e `updateOne`.

Não serão usados:

- Mongoose;
- Prisma;
- TypeORM;
- Sequelize;
- outro ORM ou ODM;
- biblioteca de repositório genérico;
- serviço externo que intermedeie o acesso ao banco.

O servidor Express e a API HTTP própria existem entre o navegador e o backend, não
entre o backend e o MongoDB. O acesso do backend ao SGBD continua direto pelo driver
oficial.

### Ponto a confirmar com o professor

O enunciado proíbe “APIs” na comunicação entre a linguagem e o SGBD. A interpretação
adotada é que essa regra impede uma API ou serviço intermediário entre o backend e o
banco. Uma API HTTP criada pelo próprio projeto para conectar o frontend ao backend
é necessária à arquitetura full stack web e não substitui o driver oficial.

Apesar de essa interpretação ser tecnicamente coerente, a redação é ampla. O aluno
deve confirmá-la com o professor antes da entrega definitiva.

## Alternativas consideradas

### Java com driver oficial do MongoDB

Seria compatível com o enunciado se usasse `mongodb-driver-sync` diretamente e não
usasse Spring Data MongoDB. A opção foi descartada porque exigiria duas linguagens,
mais configuração e maior cuidado para impedir que conveniências do ecossistema
Spring escondessem o acesso direto.

Fonte oficial: [MongoDB Java Sync Driver](https://www.mongodb.com/docs/drivers/java/sync/current/get-started/).

### Neo4j com driver oficial para JavaScript

O Neo4j seria apropriado se travessias complexas de dependências fossem o centro do
sistema. No escopo aprovado, as consultas partem principalmente de aplicações e de
seus dados agregados. Usar grafo aumentaria a curva de aprendizagem sem vantagem
proporcional.

Fonte oficial: [Neo4j JavaScript Driver](https://neo4j.com/docs/javascript-manual/current/install/).

## Execução local do banco

O MongoDB Community Server será executado localmente para que a demonstração não
dependa de internet nem de um serviço externo. A instalação oficial para Windows é
documentada em [Install MongoDB Community Edition on Windows](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-windows/).

O MongoDB Compass é gratuito e poderá ser utilizado para inspeção e diagnóstico.
Ele não substituirá a interface web.

O suporte do DBeaver ao MongoDB depende da edição instalada. A documentação atual do
DBeaver informa que o driver específico está disponível nas edições Lite,
Enterprise e Ultimate. Portanto, o projeto não dependerá do DBeaver.

Fontes:

- [MongoDB Compass](https://www.mongodb.com/docs/compass/)
- [MongoDB no DBeaver](https://dbeaver.com/docs/dbeaver/MongoDB/)

## Organização inicial planejada

```text
frontend/   aplicação React
backend/    API Express e acesso direto ao MongoDB
database/   validações, índices e dados fictícios reproduzíveis
docs/       requisitos, decisões e modelagens
```

O primeiro incremento de código deverá ser vertical e pequeno: verificar o ambiente,
subir o MongoDB, criar uma API de diagnóstico com conexão direta e exibir o estado da
API em uma página React. O cadastro completo será dividido em incrementos seguintes.

