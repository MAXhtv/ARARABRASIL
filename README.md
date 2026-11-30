# ARARA BRASIL

Um e-commerce de discos de vinil e CDs nacionais.

Este projeto tem o intuito de simular uma loja virtual que atua no ramo musical brasileiro, disponibilizando CDs e discos de vinil antigos, preservando a cultura nacional. Integra funcionalidades de gerenciamento de produtos, autenticação de usuários, processamento de pedidos e pagamentos via PIX.

![Página inicial da ARARA BRASIL](images/Screenshot%202026-11-29%20004948.png)

# TECNOLOGIAS

Neste projeto, foram utilizadas as seguintes tecnologias:

**No Front-End:**
- React.js (puro, sem Vite, para ter mais controle sobre a configuração do ambiente).
- CSS.
- Axios.

**No Back-End:**
- Node.js.
- Express.
- MySQL.
- JWT (JSON Web Token).
- Bcrypt.

Também há integração com a API da Juntos e Faz, utilizada como gateway de pagamento principal via PIX.

# ARQUITETURA

A aplicação utiliza a arquitetura cliente-servidor, sendo dividida em duas partes principais: o Front-End, desenvolvido com React.js, e o Back-End, desenvolvido com Node.js e Express.

Além disso, há o banco de dados MySQL, que se comunica exclusivamente com o Back-End e é responsável por armazenar as informações relacionadas aos usuários, produtos, pedidos e pagamentos.

![Estrutura de pastas do projeto](images/Screenshot%202026-11-29%20005120.png)

# FUNCIONALIDADES

**Gerenciamento de usuários:**
- Cadastro de usuários.
- Login e autenticação.
- Armazenamento de senhas utilizando Bcrypt.
- Autenticação por JWT.
- Controle de permissões entre usuários comuns e administradores.

**Catálogo de produtos:**
- Listagem dinâmica de produtos.
- Consulta individual de produtos.
- Exibição de informações e preços.
- Gerenciamento de estoque.
- Cadastro de produtos por administradores.

**Gerenciamento de pedidos:**
- Criação de pedidos.
- Associação de pedidos aos usuários autenticados.
- Validação da disponibilidade de estoque.
- Reserva e atualização de estoque.
- Registro de informações do cliente e do produto.
- Controle de status dos pedidos.

**Sistema de pagamentos:**
- Integração com gateway PIX.
- Criação de cobranças.
- Armazenamento dos identificadores de pagamento.
- Consulta de status dos pagamentos.
- Atualização do status do pedido conforme a confirmação do pagamento.

# SOBRE A API DO PROJETO

O Back-End disponibiliza endpoints para comunicação entre o Front-End e o servidor:

| Endpoint | Método | Descrição |
|---|---|---|
| `/products` | GET | Lista os produtos. |
| `/products/:id` | GET | Consulta um produto pelo ID. |
| `/products/newProduct` | POST | Cadastra um novo produto. |
| `/auth/login` | POST | Realiza a autenticação do usuário. |
| `/users/newUser` | POST | Cadastra um novo usuário. |
| `/orders` | POST | Registra um pedido. |
| `/orders/payments` | GET | Consulta os pagamentos. |
| `/orders/:order_id/payment` | GET | Consulta o pagamento de um pedido. |

**Observação:** os endpoints protegidos exigem autenticação e, quando necessário, autorização administrativa. Para entender melhor o funcionamento da aplicação, recomenda-se analisar o código-fonte por completo.

# BANCO DE DADOS

O projeto utiliza MySQL como sistema de gerenciamento de banco de dados relacional.

Principais entidades:

- **users:** armazenamento dos dados dos usuários e suas permissões.
- **produtos:** informações dos produtos, preços e estoque.
- **orders:** registros dos pedidos e informações de entrega.
- **payments:** informações das cobranças e seus respectivos status.

O relacionamento entre pedidos e pagamentos permite associar cada cobrança ao pedido correspondente.

As operações de criação de pedidos utilizam transações SQL para manter a consistência entre o registro do pedido e a atualização do estoque.

# SEGURANÇA

Foram utilizados mecanismos de segurança em diferentes camadas:

- Hash de senhas com Bcrypt.
- Autenticação utilizando JSON Web Tokens (JWT).
- Middlewares para proteção de rotas.
- Controle de autorização para operações administrativas.
- Validação de dados recebidos pelo Back-End.
- Consultas SQL parametrizadas para reduzir os riscos de SQL Injection.
- Separação de credenciais por meio de variáveis de ambiente.

# INTEGRAÇÃO DE PAGAMENTOS

A aplicação utiliza a API da Juntos e Faz para integração com pagamentos via PIX.

O fluxo de pagamento envolve:

- Criação do pedido.
- Verificação da disponibilidade do produto.
- Atualização do estoque.
- Solicitação de cobrança ao gateway.
- Armazenamento dos dados da cobrança.
- Consulta do status do pagamento.
- Atualização do pedido após a confirmação.

**Ambiente de testes:** a integração com o gateway utiliza o ambiente de staging, cujas respostas são simuladas e não representam transações financeiras reais.

# INSTALAÇÃO E EXECUÇÃO

**Pré-requisitos:**
- Node.js.
- npm.
- MySQL.
- Git.

**Clone o repositório:**

```bash
git clone URL_DO_REPOSITORIO
cd ARARA-BRASIL
```

**Configure o banco de dados:**

Crie o banco de dados MySQL e importe o arquivo SQL disponibilizado em `database/arara_brasil.sql`.

```sql
CREATE DATABASE vinildb;
```

**Configure o Back-End:**

```bash
cd serverside
npm install
```

Configure as variáveis de ambiente no arquivo `.env`, conforme os nomes definidos na aplicação.

Exemplo:

```env
PORT=8080
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=vinildb
TOKEN=seu_token
```

**Inicie o servidor:**

```bash
npm start
```

**Configure o Front-End:**

Em outro terminal:

```bash
cd clientside
npm install
npm start
```

para acessar o painel admin, acesse /admin e coloque usuario:admin e senha:adminadmin

# SOBRE O USO DE INTELIGÊNCIA ARTIFICIAL

A inteligência artificial foi utilizada como ferramenta de apoio durante o desenvolvimento, principalmente no arquivo `orders.js`, que corresponde à funcionalidade mais complexa e com maior quantidade de linhas de código, além de auxiliar na produção do design da aplicação.

A ferramenta utilizada foi a versão mais recente do ChatGPT, atuando como mecanismo de pesquisa, assistente de desenvolvimento e apoio na realização de testes.

Enquanto o ChatGPT auxiliava na construção de determinadas partes do código, seja como base para implementação ou por meio de arquivos separados, eu me concentrava no desenvolvimento de outras funcionalidades.

Abaixo, um exemplo de trecho do código desenvolvido durante a implementação do sistema.

![Trecho de código do projeto](images/Screenshot%202026-11-29%20005238.png)

Todo o código foi revisado e validado por mim. Durante o processo, priorizei solicitações em blocos de código, em vez de solicitar arquivos completos de uma só vez. Também desenvolvi códigos-base que foram posteriormente aprimorados por mim, com o objetivo de agilizar o processo de desenvolvimento.
