# DevBurger API

**API REST para uma aplicação Full Stack de pedidos de hamburgueria.**

[English](README.md) | [Português](README.pt-BR.md)

O DevBurger é um projeto Full Stack guiado, desenvolvido durante minha formação na **DevClub**. Este repositório contém o backend da aplicação, construído com Node.js, Express, PostgreSQL, MongoDB e Stripe.

A API oferece autenticação de usuários, gerenciamento de produtos e categorias, pedidos, operações administrativas e inicialização de pagamentos em ambiente de testes.

A implementação guiada foi concluída em dezembro de 2026. Além do conteúdo acompanhado nas aulas, trabalhei validações, autorização, tratamento de erros e testes automatizados.

**Status:** Projeto guiado concluído · Portfólio e aprendizado · Não preparado para produção

**Frontend:** [DevBurger Interface](https://github.com/brunohsantana-dev/devburger-interface)

## Funcionalidades

### Autenticação e autorização
- Cadastro e login de usuários
- Senhas protegidas com bcrypt
- Autenticação JWT
- Controle de acesso para clientes e administradores
- Cadastro público sem concessão de privilégios administrativos
- Consulta individual de pedidos por cliente

### Produtos e categorias
- Cadastro e atualização de produtos
- Cadastro e atualização de categorias
- Upload de imagens com Multer
- Relacionamento entre produtos e categorias via Sequelize
- Identificação de produtos em oferta
- Validação de dados com Yup
- Verificação de nomes duplicados no cadastro de produtos

### Pedidos
- Criação de pedidos no MongoDB
- Consulta de produtos e preços diretamente no banco
- Armazenamento dos dados dos produtos no momento do pedido
- Validação de IDs e quantidades
- Listagem de pedidos por cliente
- Listagem geral e alteração de status para administradores

### Pagamentos
- Integração com Stripe PaymentIntents
- Cálculo do valor dos produtos no servidor
- Validação dos itens antes de iniciar o pagamento
- Retorno do `clientSecret` ao frontend React

A integração de pagamentos funciona como parte do projeto educacional, mas ainda requer webhooks, reconciliação e proteção contra duplicidade antes de uma utilização comercial.

## Tecnologias

| Área | Tecnologias |
|---|---|
| Backend | Node.js 24+, Express 5 |
| Banco relacional | PostgreSQL, Sequelize |
| Banco de documentos | MongoDB, Mongoose |
| Autenticação | JWT, bcrypt |
| Validação | Yup |
| Uploads | Multer, UUID |
| Pagamentos | Stripe |
| Desenvolvimento | pnpm, Biome, Docker, Git |

## Arquitetura

A aplicação separa rotas, autenticação, controllers, modelos e persistência.

```text
Requisição HTTP
       |
  Express Router
       |
Autenticação / Autorização
       |
   Controllers
       |
       +-- Sequelize ---- PostgreSQL
       |                  Usuários, produtos, categorias
       |
       +-- Mongoose ----- MongoDB
       |                  Pedidos
       |
       +-- Stripe API --- PaymentIntents
```

O PostgreSQL armazena os dados relacionais. O MongoDB registra cada pedido como um documento, preservando informações dos itens no momento da compra.

O Stripe é utilizado para iniciar pagamentos em ambiente de testes. A criação do pedido ainda não exige confirmação independente do pagamento no servidor.

## Estrutura do Projeto

```text
src/
├── app/
│   ├── controllers/
│   │   ├── stripe/
│   │   ├── CategoryController.js
│   │   ├── OrderController.js
│   │   ├── ProductController.js
│   │   ├── SessionController.js
│   │   └── UserController.js
│   ├── middlewares/
│   ├── models/
│   └── schemas/
├── config/
├── database/
│   ├── migrations/
│   └── index.js
├── app.js
├── routes.js
└── server.js

tests/
└── checkpoint.test.js

uploads/
└── .gitkeep
```

## Rotas da API

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/users` | Público | Cadastro de cliente |
| POST | `/sessions` | Público | Login e geração de JWT |
| GET | `/products` | Autenticado | Listagem de produtos |
| POST | `/products` | Admin | Cadastro de produto e imagem |
| PUT | `/products/:id` | Admin | Atualização de produto |
| GET | `/categories` | Autenticado | Listagem de categorias |
| POST | `/categories` | Admin | Cadastro de categoria |
| PUT | `/categories/:id` | Admin | Atualização de categoria |
| GET | `/orders` | Autenticado | Consulta de pedidos conforme o usuário |
| POST | `/orders` | Autenticado | Criação de pedido |
| PUT | `/orders/:id` | Admin | Atualização do status |
| POST | `/create-payment-intent` | Autenticado | Inicialização do pagamento Stripe |
| GET | `/product-file/:file` | Público | Imagem de produto |
| GET | `/category-file/:file` | Público | Imagem de categoria |

### Exemplo de pedido

```json
{
  "products": [
    {
      "id": 1,
      "quantity": 2
    }
  ]
}
```

A API consulta os dados e preços reais no PostgreSQL, evitando confiar em preços enviados pelo cliente.

### Exemplo de pagamento

`POST /create-payment-intent`

```json
{
  "products": [
    {
      "id": 1,
      "quantity": 2
    }
  ]
}
```

A API calcula o total em centavos, cria o PaymentIntent em reais brasileiros e retorna o `clientSecret` ao frontend.

### Contratos importantes

- Os preços dos produtos são armazenados em centavos inteiros.
- Os uploads utilizam `multipart/form-data`.
- O schema de pedidos armazena o preço de cada item como string.
- O status inicial dos pedidos é `order made`.
- Atualizações de status aceitam atualmente qualquer string não vazia.
- A verificação de nomes duplicados ocorre no cadastro, mas ainda não existe uma restrição de unicidade correspondente no banco.

## Executando Localmente

### Pré-requisitos

- Node.js 24+
- pnpm
- PostgreSQL
- MongoDB
- Credenciais de teste do Stripe

### 1. Clonar o repositório

```bash
git clone https://github.com/brunohsantana-dev/devburger-api.git
cd devburger-api
```

### 2. Instalar dependências

```bash
pnpm install --frozen-lockfile
```

### 3. Configurar o ambiente

Copie `.env.example` para `.env` e configure:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=devburger-db

JWT_SECRET=replace_with_a_long_random_secret

MONGO_URL=mongodb://localhost:27017/devburger
FRONTEND_URL=http://localhost:5173

STRIPE_SECRET_KEY=sk_test_your_stripe_test_secret
```

A variável `STRIPE_SECRET_KEY` ainda não consta no `.env.example` publicado, mas é necessária para a integração de pagamentos.

Nunca publique credenciais reais ou arquivos `.env`.

### 4. Executar migrations

Com o PostgreSQL ativo e o banco configurado:

```bash
pnpm exec sequelize-cli db:migrate:status
pnpm exec sequelize-cli db:migrate
```

Em bancos existentes, revise as migrations pendentes e faça backup antes de aplicá-las.

### 5. Iniciar a API

```bash
pnpm dev
```

Endereço padrão da API: `http://localhost:3001`

Frontend: `http://localhost:5173`

### Comandos

```bash
pnpm dev       # Desenvolvimento
pnpm start     # Execução sem watch
pnpm lint      # Lint com Biome
pnpm check     # Verificações do Biome
node --test    # Testes de checkpoint
```

Contas administrativas devem ser configuradas separadamente no banco de desenvolvimento. O cadastro público cria somente usuários comuns.

## Testes e Engenharia

O repositório contém testes automatizados com o runner nativo do Node.js.

Os cenários cobrem, entre outros:

- Privilégios de cadastro
- Comportamento da autenticação
- Atualização de produtos e categorias
- Validação de pedidos
- Isolamento dos pedidos por cliente
- Proteção de rotas administrativas
- Tratamento de erros HTTP
- CORS
- Limites e tipos de upload

Os testes utilizam mocks para diversas operações de banco. Não equivalem a uma suíte completa de integração com PostgreSQL, MongoDB e Stripe reais.

## Limitações Conhecidas

O DevBurger foi concluído dentro do escopo educacional, mas ainda não deve ser utilizado para processar pagamentos reais sem melhorias.

Entre as evoluções previstas estão:

- Webhooks verificados do Stripe
- Associação entre PaymentIntent e pedido
- Idempotência e proteção contra duplicidade
- Reconciliação de pagamentos e pedidos
- Consistência da taxa de entrega
- Restrição de unicidade de produtos no banco
- Regras de transição entre status
- Validação do conteúdo real das imagens
- Limpeza de uploads não utilizados
- URLs configuráveis fora do ambiente local
- Testes de integração e CI
- Diagnóstico de performance e testes de carga

As permissões administrativas são obtidas do JWT e podem permanecer válidas até a expiração do token, mesmo após mudanças posteriores de privilégio.

## Continuidade do Projeto

O DevBurger foi desenvolvido como projeto integrador guiado da formação Full Stack da DevClub.

O objetivo foi consolidar conhecimentos de frontend, backend, bancos de dados, autenticação, integrações e comunicação entre diferentes camadas da aplicação.

A próxima etapa é aplicar esse aprendizado em uma versão autoral, com identidade visual própria, melhorias de experiência e decisões técnicas independentes.

O DevBurger original permanece como registro da formação e como case de portfólio. Qualquer futura adaptação comercial exigirá validações técnicas adicionais e respeito aos direitos de reutilização do código e dos recursos utilizados.

---

**Desenvolvido por [Bruno Santana](https://github.com/brunohsantana-dev)**

*Projeto Full Stack guiado · DevClub · 2026*
