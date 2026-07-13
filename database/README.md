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
