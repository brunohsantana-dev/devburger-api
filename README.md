# DevBurger API

**A REST API powering a full-stack restaurant ordering application.**

[English](README.md) | [Português](README.pt-BR.md)

DevBurger is a guided Full Stack project developed during my training at **DevClub**. This repository contains the backend, built with Node.js, Express, PostgreSQL, MongoDB, and Stripe.

It supports user authentication, product and category management, customer orders, administrative operations, and Stripe test-payment initialization.

The guided Full Stack implementation was completed in December 2026. This repository documents both the course implementation and additional work on validation, authorization, error handling, and automated backend tests.

**Project status:** Guided implementation complete · Educational / portfolio project · Not production-ready

**Frontend:** [DevBurger Interface](https://github.com/brunohsantana-dev/devburger-interface)

## Features

### Authentication and authorization
- User registration and login with JWT
- Password hashing with bcrypt
- Customer and administrator access levels
- Public registration always creates regular users
- Administrative middleware for protected operations
- Customer-specific order access

### Products and categories
- Product creation and updates
- Category creation and updates
- Image uploads with Multer
- Product-category relationships through Sequelize
- Product offer flags
- Server-side validation using Yup
- Duplicate product-name check during creation
- Validation of existing categories

### Orders
- Order creation and storage in MongoDB
- Product and customer information retrieved from authenticated server data
- Product snapshots stored with each order
- Validation of product IDs and quantities
- Customer-specific order listing
- Administrative order listing and status updates

### Payments
- Stripe PaymentIntent integration in test mode
- Payment amounts calculated using product prices stored in PostgreSQL
- Server-side validation of products and quantities
- PaymentIntent client secret returned to the React frontend

The payment integration is intended for learning and demonstration. Verified webhooks, payment-order reconciliation, and idempotent processing remain future improvements.

## Tech Stack

| Area | Technologies |
|---|---|
| Runtime | Node.js 24+ |
| HTTP API | Express 5 |
| Relational database | PostgreSQL |
| ORM and migrations | Sequelize, Sequelize CLI |
| Document database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| Validation | Yup |
| Uploads | Multer, UUID |
| Payments | Stripe |
| Development tools | pnpm, Biome, Docker |

## Architecture

The API separates routing, authentication, business logic, and data persistence.

```text
HTTP Request
    |
Express Router
    |
Authentication / Authorization
    |
Controllers
    |
    +-- Sequelize ------ PostgreSQL
    |                    Users, Products, Categories
    |
    +-- Mongoose ------- MongoDB
    |                    Orders
    |
    +-- Stripe API ----- PaymentIntents
```

PostgreSQL manages relational information such as users, products, categories, and their associations.

MongoDB stores orders as documents, preserving product details and prices at the moment an order is created.

Stripe is used to initialize payments. The current order-creation endpoint does not independently verify that a PaymentIntent has succeeded.

### Project Structure

```text
src/
├── app/
│   ├── controllers/
│   │   ├── stripe/
│   │   │   └── CreatePaymentIntentController.js
│   │   ├── CategoryController.js
│   │   ├── OrderController.js
│   │   ├── ProductController.js
│   │   ├── SessionController.js
│   │   └── UserController.js
│   ├── middlewares/
│   │   ├── admin.js
│   │   └── auth.js
│   ├── models/
│   │   ├── Category.js
│   │   ├── Product.js
│   │   └── User.js
│   └── schemas/
│       └── Order.js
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

## API Endpoints

All endpoints below the authentication middleware require a JWT in the `Authorization` header.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/users` | Public | Register a customer |
| POST | `/sessions` | Public | Authenticate and return JWT |
| GET | `/products` | Authenticated | List products |
| POST | `/products` | Admin | Create product with image |
| PUT | `/products/:id` | Admin | Update product |
| GET | `/categories` | Authenticated | List categories |
| POST | `/categories` | Admin | Create category |
| PUT | `/categories/:id` | Admin | Update category |
| GET | `/orders` | Authenticated | List own orders, or all orders for admins |
| POST | `/orders` | Authenticated | Create an order |
| PUT | `/orders/:id` | Admin | Update order status |
| POST | `/create-payment-intent` | Authenticated | Initialize a Stripe payment |
| GET | `/product-file/:file` | Public | Serve uploaded product image |
| GET | `/category-file/:file` | Public | Serve uploaded category image |

### Example: Create an Order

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

The API retrieves product information and prices from PostgreSQL rather than trusting customer-supplied prices.

### Example: Initialize a Payment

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

The API validates the items, calculates the total in integer cents, and creates a Stripe PaymentIntent in BRL.

The response includes a `clientSecret` for the frontend. It also currently includes a Stripe Dashboard review link.

### Important Data Contracts

- Product prices are stored as integer cents.
- Product/category image uploads use multipart/form-data.
- The order schema currently stores individual item prices as strings.
- New orders start with the status `order made`.
- Order status updates currently accept any nonempty string.
- Duplicate-name validation runs during product creation, but database-level name uniqueness is not enforced.

## Local Development

### Requirements

- Node.js 24+
- pnpm
- PostgreSQL
- MongoDB
- Stripe test account and credentials

PostgreSQL and MongoDB can run locally or inside Docker containers. This repository does not currently provide a Docker Compose configuration.

### 1. Clone the repository

```bash
git clone https://github.com/brunohsantana-dev/devburger-api.git
cd devburger-api
```

### 2. Install dependencies

```bash
pnpm install --frozen-lockfile
```

### 3. Configure environment variables

Copy `.env.example` to `.env`.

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

The existing `.env.example` does not yet include `STRIPE_SECRET_KEY`; add it to your local configuration before starting payment-related functionality.

Never commit real credentials, access tokens, or `.env` files.

### 4. Apply database migrations

Make sure PostgreSQL is running and the configured database and user exist.

```bash
pnpm exec sequelize-cli db:migrate:status
pnpm exec sequelize-cli db:migrate
```

For existing databases, review pending migrations and back up data before applying them. MongoDB orders do not use SQL migrations.

### 5. Start the API

```bash
pnpm dev
```

The API runs at:

`http://localhost:3001`

The frontend normally runs at:

`http://localhost:5173`

### Available Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start API with automatic restart |
| `pnpm start` | Start API without watch mode |
| `pnpm lint` | Run Biome lint |
| `pnpm check` | Run Biome checks |
| `node --test` | Run backend checkpoint tests |

Administrator accounts must be provisioned separately in the development database. Public registration does not grant administrative privileges.

## Testing and Engineering

The repository includes automated checkpoint tests using Node.js's built-in test runner.

The test suite exercises selected scenarios involving:

- User registration and administrator privileges
- Authentication behavior
- Product and category updates
- Product and order validation
- Customer order isolation
- Authorization middleware
- HTTP error handling
- CORS behavior
- Invalid uploads and size limits

These tests use mocked database operations and do not constitute complete integration testing with live PostgreSQL, MongoDB, or Stripe services.

Additional full-flow verification is recommended before any real-world deployment.

## Known Limitations

This API was developed as part of a guided educational project and is not yet suitable for handling real customer payments without further engineering.

Important improvements include:

- Verified Stripe webhook processing
- PaymentIntent-to-order association
- Idempotency and duplicate-payment protection
- Payment and order reconciliation
- Delivery fee calculation and consistency
- Database-level product-name uniqueness
- More restrictive order-status transitions
- Image-content validation and orphaned-file cleanup
- Configurable public image URLs
- Database readiness and startup handling
- Expanded integration tests and automated CI

JWT access permissions are currently derived from token claims, so changes to a user's administrative privileges may not take effect until the token expires.

The upload filter checks declared MIME types, not the actual file contents.

## Project Context and Next Steps

DevBurger was completed as a guided Full Stack application during my DevClub training.

The goal was to understand how a frontend, REST API, relational database, document database, and payment integration work together.

My next step is to apply this knowledge to an independently developed version with its own visual identity, improved user experience, and selected architectural improvements.

The original DevBurger remains an educational and portfolio case study. Future commercial adaptations will require additional validation and appropriate rights to reused source code and assets.

---

**Developed by [Bruno Santana](https://github.com/brunohsantana-dev)**

*Guided Full Stack project · DevClub · 2026*
