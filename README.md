# LowCode Atlas

Projeto prático da disciplina **CSI603 - Banco de Dados II**.

O LowCode Atlas será um sistema web full stack para catalogar e acompanhar
aplicações low-code de uma empresa genérica. A proposta é oferecer uma visão simples
das aplicações existentes, seus responsáveis, plataformas, ambientes, conectores,
revisões de governança e histórico de versões.

## Situação atual

O projeto concluiu a definição inicial do problema e da stack. O primeiro incremento
vertical conecta a interface React à API Express e ao MongoDB local.

- Frontend: React, TypeScript e Vite
- Backend: Node.js 24 LTS, TypeScript e Express 5
- SGBD NoSQL: MongoDB Community Server 8.0 local, orientado a documentos
- Acesso ao banco: driver oficial `mongodb` 7.x, sem ORM ou ODM
- Testes: Vitest e testes de integração da API com recursos nativos do Node.js
- Ferramentas: VS Code, npm, Git e GitHub; MongoDB Compass como apoio opcional

As decisões aprovadas estão registradas em
[`docs/01-tema-e-requisitos.md`](docs/01-tema-e-requisitos.md) e
[`docs/02-decisoes-tecnicas.md`](docs/02-decisoes-tecnicas.md).

## Objetivo acadêmico

O sistema deverá utilizar um SGBD não relacional adequado ao domínio e acessá-lo
diretamente por meio do driver oficial do próprio SGBD, sem ORM ou camada de
abstração de terceiros. A aplicação web deverá permitir inserir e consultar dados
sem depender de linha de comando ou de aplicativo administrativo do banco.

A fonte oficial dos requisitos acadêmicos é o arquivo `Projeto Prático.pdf` na raiz
do repositório. As regras de colaboração do projeto estão em `AGENTS.md`.

## Executar o primeiro incremento

Pré-requisitos verificados no ambiente de desenvolvimento:

- Node.js 24 LTS;
- npm 11;
- MongoDB Community Server 8.0.

Em um novo terminal do VS Code, execute:

```powershell
.\database\start-mongodb.cmd
npm.cmd install
npm.cmd run dev
```

Abra `http://127.0.0.1:5173`. A página deve mostrar a API e o MongoDB como
conectados. O backend responde diretamente em `http://127.0.0.1:3000/api/health`.

Para encerrar o banco ao final:

```powershell
.\database\stop-mongodb.cmd
```

### Verificações

```powershell
npm.cmd run test
npm.cmd run typecheck
npm.cmd run build
```

Usamos `npm.cmd` no PowerShell porque a política atual do Windows bloqueia o wrapper
`npm.ps1`. Essa limitação não afeta o Node.js nem a aplicação.

## Organização

A estrutura continuará crescendo gradualmente. Neste momento, frontend e backend
contêm apenas a base de diagnóstico; as funcionalidades de negócio ainda não foram
implementadas.

```text
.
|-- AGENTS.md
|-- Projeto Prático.pdf
|-- README.md
|-- backend/
|-- database/
|-- docs/
|   |-- 01-tema-e-requisitos.md
|   `-- 02-decisoes-tecnicas.md
|-- frontend/
`-- modelosparapublicaodeartigos/
```

## Próximas decisões

1. Confirmar com o professor a interpretação da regra sobre a API HTTP própria.
2. Validar manualmente o primeiro incremento no navegador.
3. Modelar e implementar o primeiro cadastro de aplicação em uma nova evolução.
