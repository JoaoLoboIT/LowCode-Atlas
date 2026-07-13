# Carga de demonstração

A implementação executável está em `backend/src/database/seed.ts` porque utiliza o
mesmo TypeScript, a mesma configuração e o driver oficial `mongodb` do backend.

Execute na raiz do projeto:

```powershell
npm.cmd run db:seed
```

O script usa `updateOne` com `upsert` e `$setOnInsert`. Essa estratégia torna a carga
idempotente: dados ausentes são inseridos, enquanto cadastros existentes são
preservados. O teste de integração confirma esse comportamento e também verifica as
duas fotografias históricas criadas para a aplicação de inspeções.
