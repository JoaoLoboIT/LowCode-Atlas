# Orientações para os agentes

## Contexto do projeto

Este repositório contém o Projeto Prático da disciplina CSI603 - Banco de Dados II.
O objetivo é definir um problema real e desenvolver um sistema full stack web que
utilize um SGBD não relacional de maneira adequada ao domínio escolhido.

O aluno ainda está definindo o tema e as tecnologias. Não presuma essas decisões e
não inicie a implementação completa antes que elas sejam discutidas e registradas.

## Fonte oficial dos requisitos

Antes de propor arquitetura ou implementar funcionalidades, leia o arquivo
`Projeto Prático.pdf`, localizado na raiz deste repositório. Ele é a fonte oficial do
enunciado. Se houver conflito entre este arquivo e o PDF, avise o aluno e siga o PDF.

Ao interpretar algum trecho ambíguo, diferencie claramente:

- exigência expressa no enunciado;
- recomendação do professor;
- sugestão técnica do agente;
- decisão ainda pendente de confirmação pelo aluno ou professor.

Não invente requisitos acadêmicos.

## Requisitos obrigatórios do trabalho

O projeto deve:

1. Resolver uma situação real.
2. Usar um SGBD não relacional, com escolha adequada e justificada para o domínio.
3. Possuir uma interface desenvolvida na linguagem escolhida para acessar o banco.
4. Permitir inserir dados e consultá-los por meio dessa interface.
5. Não depender de linha de comando nem de aplicativo administrativo do SGBD como
   interface de uso. O enunciado informa que isso resulta em nota zero.
6. Comunicar-se diretamente com o SGBD sem ORM, sem biblioteca de abstração do
   banco e sem serviço/API de terceiros intermediando esse acesso.
7. Usar, para o acesso ao banco, somente biblioteca ou driver fornecido pelo próprio
   SGBD não relacional. Drivers destinados à conexão são permitidos.
8. Ter complexidade suficiente para demonstrar uma solução significativa; o
   enunciado alerta que sistemas muito simples receberão notas proporcionais.

Trate a regra do item 6 com cuidado. Antes de adicionar qualquer dependência que
acesse, modele ou consulte o banco, identifique seu fornecedor e confirme que ela é
oficial do SGBD e compatível com o enunciado. Frameworks de interface, servidor,
validação e testes podem ser discutidos separadamente, mas não devem ocultar nem
substituir o acesso direto ao banco. Em caso de dúvida, pare essa decisão e recomende
confirmação com o professor.

## Restrições para a escolha do domínio

- Evite domínios semelhantes aos exemplos tradicionais de livros e exercícios,
  como bibliotecas, universidades e locadoras.
- O domínio precisa apresentar uma razão concreta para usar NoSQL.
- Não escolha o banco antes de identificar os dados, relacionamentos, padrões de
  consulta, volume esperado e requisitos de consistência.
- Não acrescente funcionalidades apenas para aumentar artificialmente a
  complexidade. A complexidade deve nascer do problema real e de suas regras.

Ao sugerir temas, apresente para cada opção: problema real, usuários, dados
armazenados, operações principais, regras de negócio, consultas relevantes e motivo
pelo qual um modelo NoSQL seria apropriado.

## Tecnologias

Stack aprovada pelo aluno em 12/07/2026:

- Frontend: React com TypeScript e Vite
- Backend/linguagem: Node.js 24 LTS, TypeScript e Express 5
- SGBD NoSQL e modelo: MongoDB Community Server 8.0, orientado a documentos,
  executado localmente
- Driver oficial do SGBD: pacote `mongodb` 7.x para Node.js, fornecido pelo MongoDB
- Testes: Vitest para testes unitários e testes de integração da API com recursos
  nativos do Node.js; ferramentas adicionais somente se justificadas
- Ferramentas de desenvolvimento e execução: VS Code, npm, Git e GitHub; MongoDB
  Compass apenas como ferramenta auxiliar de inspeção

É proibido adicionar Mongoose, Prisma, TypeORM, Sequelize ou qualquer ORM, ODM ou
biblioteca que abstraia o acesso ao MongoDB. Todo acesso ao banco deve ficar no
backend e usar diretamente o driver oficial `mongodb`.

Quando ajudar na escolha, compare poucas alternativas adequadas em termos de:

- aderência às proibições do enunciado;
- adequação dos dados e consultas ao modelo NoSQL;
- curva de aprendizagem do aluno;
- facilidade de executar e demonstrar o sistema;
- documentação e driver oficial disponíveis;
- viabilidade de concluir no prazo;
- facilidade de explicar e defender as decisões no artigo e na apresentação.

Altere esta stack somente depois de nova aprovação explícita do aluno.

## Etapas acadêmicas

Conduza o trabalho incrementalmente, respeitando as etapas indicadas no enunciado.

### Etapa 1 - Definição do problema

Produzir e validar:

- nome do sistema;
- nomes completos e matrículas dos integrantes;
- descrição resumida e finalidade;
- usuários envolvidos;
- requisitos e regras de negócio;
- dados que precisam ser armazenados;
- operações de inserção e consultas;
- justificativa inicial para NoSQL.

Não avance para a arquitetura definitiva enquanto o problema e os requisitos não
estiverem claros.

### Etapa 2 - Modelo conceitual

Criar um diagrama conceitual em notação ER (Peter Chen ou equivalente) ou UML.
O enunciado recomenda fortemente o brModelo. Se outra ferramenta ou notação for
usada, documente o nome da ferramenta e a notação adotada.

O modelo conceitual deve representar o domínio, sem ser distorcido prematuramente
pelas características do SGBD escolhido.

### Etapa 3 - Modelo lógico NoSQL

Realizar e documentar o mapeamento conceitual-lógico. O enunciado recomenda o
brModelo Next e sugere a abordagem de projeto lógico de alto e baixo nível vista em
sala.

Justifique, conforme o tipo de banco escolhido:

- estruturas, documentos, coleções, chaves, nós/arestas ou famílias de colunas;
- dados embutidos versus referências;
- duplicação ou desnormalização;
- identificadores;
- índices;
- restrições e validações;
- consultas que orientaram a modelagem;
- consistência e atualizações relacionadas.

Não reproduza automaticamente um modelo relacional dentro do banco NoSQL.

### Etapa 4 - Scripts do banco e dados

Criar scripts reproduzíveis para preparar o banco e inserir dados de demonstração.
Quando aplicável, incluir criação de estruturas, validações, índices e carga inicial.
Os scripts devem poder ser executados sem depender de uma ferramenta administrativa
como interface final do sistema.

Nunca versionar senhas, tokens, strings de conexão privadas ou outros segredos.
Fornecer um arquivo de exemplo para as variáveis de ambiente necessárias.

### Etapa 5 - Finalização e apresentação

Finalizar o sistema, verificar a execução completa e preparar apresentação e/ou
vídeo. A demonstração deve explicar o problema, apresentar a solução e mostrar a
aplicação funcionando, incluindo inserção e consulta de dados pela interface web.

O enunciado sugere hospedar o código-fonte no GitHub ou serviço semelhante. Não
publique nem envie arquivos para serviços externos sem autorização explícita do
aluno.

## Entregáveis

Considere como entregáveis:

- código-fonte e arquivos de configuração;
- scripts de criação/preparação e inserção de dados;
- apresentação e/ou gravação de vídeo;
- artigo no formato da Sociedade Brasileira de Computação (SBC), com no máximo
  6 páginas.

Para orientar o artigo, o enunciado indica como referência os artigos de
Demonstrações e Aplicações dos anais estendidos do Simpósio Brasileiro de Banco de
Dados (SBBD). Não invente uma estrutura obrigatória que não esteja no enunciado;
proponha uma estrutura e identifique-a como sugestão.

## Forma de colaboração e ensino

Este projeto também serve para o aluno aprender a usar o Codex e compreender o
sistema que apresentará. Portanto:

- explique decisões em linguagem clara e relacione-as à disciplina;
- faça perguntas focadas quando uma decisão do aluno for realmente necessária;
- apresente alternativas e trade-offs antes de decisões arquiteturais importantes;
- avance em etapas pequenas e verificáveis;
- não gere o sistema inteiro de uma vez sem explicar suas partes;
- não faça alterações fora do escopo solicitado;
- não invente respostas em nome do aluno, como tema, regras de negócio ou dados dos
  integrantes;
- destaque pontos que precisam ser confirmados com o professor;
- ao implementar, explique como executar e como verificar manualmente o resultado;
- ajude o aluno a conseguir justificar cada escolha no artigo e na apresentação.

Ao receber uma solicitação ampla, primeiro identifique a etapa atual, as decisões já
confirmadas e a menor próxima entrega útil.

## Organização recomendada da documentação

À medida que as decisões forem tomadas, mantenha documentação separada para não
sobrecarregar este arquivo:

- `README.md`: visão geral e instruções de execução;
- `docs/requisitos.md`: tema, escopo, usuários, requisitos e regras de negócio;
- `docs/decisoes-tecnicas.md`: alternativas avaliadas e justificativas;
- `docs/modelagem-conceitual.md`: diagrama e explicações da Etapa 2;
- `docs/modelagem-logica.md`: mapeamento e decisões NoSQL da Etapa 3;
- `docs/roteiro-demonstracao.md`: roteiro da apresentação ou vídeo.

Crie esses arquivos apenas quando forem úteis para a etapa atual ou quando o aluno
solicitar.

## Regras de implementação e validação

Depois que a stack for definida:

- mantenha separação clara entre interface, regras da aplicação e acesso ao banco;
- valide entradas e trate erros sem expor dados sensíveis;
- preserve o acesso direto pelo driver oficial do SGBD;
- use dados de demonstração fictícios e seguros;
- mantenha comandos de instalação, execução e testes documentados;
- adicione testes proporcionais à importância da alteração;
- execute os testes, análise estática e build disponíveis antes de concluir;
- informe o que foi alterado, como foi validado e qualquer limitação restante.

Se não for possível executar alguma verificação, não afirme que ela passou. Explique
objetivamente o que ficou pendente.
