# Banco de dados local

O desenvolvimento usa MongoDB Community Server 8.0 instalado no perfil do usuário.
O processo escuta somente em `127.0.0.1:27017`.

## Comandos no Windows

Execute a partir da raiz do repositório:

```powershell
.\database\start-mongodb.cmd
.\database\status-mongodb.cmd
.\database\stop-mongodb.cmd
```

Dados e logs são mantidos fora do Git em:

```text
%LOCALAPPDATA%\LowCodeAtlas\mongodb
```

Esses comandos são auxiliares de desenvolvimento. A interface final do trabalho será
a aplicação web, nunca um terminal, MongoDB Compass ou outro administrador de banco.

## Preparar estruturas

Com o MongoDB ativo, execute:

```powershell
npm.cmd run db:setup
```

O script usa diretamente o driver oficial para criar ou atualizar:

- coleção `applications`;
- coleção `application_versions`;
- validação de tipos e valores permitidos;
- índice único `uq_applications_internal_code`;
- índice composto `idx_applications_platform_status`;
- índice `idx_applications_team`;
- índices único e histórico das versões por aplicação.

## Dados fictícios de demonstração

Com o MongoDB ativo e as estruturas preparadas, execute:

```powershell
npm.cmd run db:seed
```

A carga usa diretamente o driver oficial `mongodb`, insere somente exemplos ausentes
e preserva documentos que já possuam o mesmo código interno. Assim, o comando pode ser
repetido antes da demonstração sem duplicar ou sobrescrever cadastros do aluno.

Os quatro exemplos cobrem plataformas, situações, criticidades, ambientes,
conectores sensíveis, revisões e duas fotografias de versões distintas. Nomes,
endereços e conteúdos são fictícios e não representam empresas reais.

Essa é uma estrutura operacional inicial. O modelo lógico acadêmico ainda será
refinado e justificado na Etapa 3.
