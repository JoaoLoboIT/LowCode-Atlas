# Frontend

Interface web do LowCode Atlas construída com React, TypeScript e Vite.

Durante o desenvolvimento, o Vite encaminha chamadas iniciadas por `/api` para o
backend local em `http://127.0.0.1:3000`. A interface não se conecta diretamente ao
MongoDB.

## Comandos

Execute a partir da raiz do repositório:

```powershell
npm.cmd run dev:frontend
npm.cmd run test --workspace frontend
npm.cmd run typecheck --workspace frontend
npm.cmd run build --workspace frontend
```
