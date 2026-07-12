# LowCode Atlas

Projeto prático da disciplina **CSI603 - Banco de Dados II**.

O LowCode Atlas será um sistema web full stack para catalogar e acompanhar
aplicações low-code de uma empresa genérica. A proposta é oferecer uma visão simples
das aplicações existentes, seus responsáveis, plataformas, ambientes, conectores,
revisões de governança e histórico de versões.

## Situação atual

O projeto está concluindo a **Etapa 1 - Definição do problema**. O tema, o escopo
funcional inicial e a stack foram aprovados. Ainda não há implementação.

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

## Organização

A estrutura será criada gradualmente conforme o avanço das etapas. Não há código de
frontend, backend ou banco neste momento.

```text
.
|-- AGENTS.md
|-- Projeto Prático.pdf
|-- README.md
|-- docs/
|   |-- 01-tema-e-requisitos.md
|   `-- 02-decisoes-tecnicas.md
`-- modelosparapublicaodeartigos/
```

## Próximas decisões

1. Confirmar com o professor a interpretação da regra sobre a API HTTP própria.
2. Verificar e preparar o ambiente local de desenvolvimento.
3. Planejar e implementar uma primeira entrega vertical pequena e verificável.
