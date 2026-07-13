# Backend

API HTTP do LowCode Atlas construída com Node.js, TypeScript e Express.

O acesso ao MongoDB está concentrado em `src/database/mongo.ts` e utiliza diretamente
o driver oficial `mongodb`. Não há ORM, ODM ou biblioteca de abstração do banco.

## Comandos

Execute a partir da raiz do repositório:

```powershell
npm.cmd run dev:backend
npm.cmd run db:seed
npm.cmd run test --workspace backend
npm.cmd run build --workspace backend
```

## Rotas atuais

- `GET /api/health`: verifica API e MongoDB;
- `GET /api/dashboard`: calcula métricas, distribuições e indicadores de atenção;
- `GET /api/applications`: lista e filtra aplicações;
- `POST /api/applications`: valida e cadastra uma aplicação;
- `PATCH /api/applications/:id`: valida e edita os dados principais;
- `GET /api/applications/:id`: consulta detalhes, ambientes e conectores;
- `POST /api/applications/:id/environments`: adiciona um ambiente;
- `POST /api/applications/:id/connectors`: adiciona um conector ou fonte de dados;
- `POST /api/applications/:id/governance-reviews`: registra uma revisão de governança;
- `GET /api/applications/:id/versions`: consulta o histórico imutável;
- `POST /api/applications/:id/versions`: registra uma fotografia da configuração atual.

Os filtros aceitos na listagem são `search`, `platform`, `status`, `criticality`,
`team`, `environment` e `connector`. O parâmetro `sort` aceita `created-desc`,
`updated-desc` e `name-asc`.

As variáveis aceitas estão documentadas no `.env.example` da raiz. Os valores locais
padrão funcionam sem criar um arquivo `.env`.
