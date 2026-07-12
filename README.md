# LowCode Atlas

Projeto prático da disciplina **CSI603 - Banco de Dados II**.

O LowCode Atlas será um sistema web full stack para catalogar e acompanhar
aplicações low-code de uma empresa genérica. A proposta é oferecer uma visão simples
das aplicações existentes, seus responsáveis, plataformas, ambientes, conectores,
revisões de governança e histórico de versões.

## Situação atual

O projeto está na **Etapa 1 - Definição do problema**. O tema e o escopo funcional
inicial foram aprovados, mas a arquitetura e as tecnologias ainda não foram
escolhidas.

- Frontend: A DEFINIR
- Backend/linguagem: A DEFINIR
- SGBD NoSQL e modelo: A DEFINIR
- Driver oficial do SGBD: A DEFINIR
- Testes: A DEFINIR
- Ferramentas de desenvolvimento e execução: A DEFINIR

As decisões aprovadas estão registradas em
[`docs/01-tema-e-requisitos.md`](docs/01-tema-e-requisitos.md).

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
|   `-- 01-tema-e-requisitos.md
`-- modelosparapublicaodeartigos/
```

## Próximas decisões

1. Validar completamente os requisitos e as consultas prioritárias.
2. Comparar alternativas de SGBD NoSQL a partir dos dados e consultas.
3. Escolher a stack com aprovação explícita do aluno.
4. Planejar e implementar uma primeira entrega vertical pequena e verificável.

