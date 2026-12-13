# Gather — Event Ticket Booking

Gather is a full-stack event ticket booking application. Users sign in to discover and search upcoming events, book tickets, and manage eligible cancellations. Administrators can create and manage events, add seats, and view event availability.

## Technology

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios, React Hook Form
- **Backend:** Node.js, Express 5, TypeScript, Prisma 7, PostgreSQL, JWT, bcrypt, Zod
- **Tests:** Vitest, Supertest, React Testing Library, PostgreSQL integration database

## Features

- Registration and sign-in with bcrypt password hashes and signed JWT access tokens.
- Authenticated upcoming-event listing and case-insensitive search by name, venue, category, dates, and ticket price.
- Event sorting by date or price, event details, live seat availability, and whole-number ticket quantity selection.
- Booking history scoped to the signed-in user.
- Administrators retain normal user abilities; their booking history and cancellation rights remain scoped to their own account.
- Cancellation by the booking owner before an event starts; cancelled seats are restored.
- Administrator-only event creation, editing, deletion, and seat additions.
- Database transactions and atomic conditional seat decrement to prevent overselling.
- PostgreSQL constraints prevent negative seat counts, invalid ticket counts, and negative monetary values.

## Architecture

The backend separates HTTP routes, controllers, Zod validators, services, middleware, and Prisma database configuration. Controllers validate and translate HTTP requests; services own business rules and persistence. Prisma migrations define the PostgreSQL schema.

The frontend separates pages, reusable components, API modules, types, route guards, and authentication context. Axios adds the stored bearer token to API calls. Route guards improve navigation UX; backend middleware remains the actual authorization boundary.

## Security notes

- Login throttling currently uses an in-memory store per API process. Multi-instance deployments need a shared rate-limit store; configure Express `trust proxy` only for trusted proxy hops so IP-based limits use the intended address.
- The frontend stores access tokens in `localStorage`, which means an XSS vulnerability could expose them. Moving to HttpOnly cookies would require a coordinated API/frontend change and CSRF protections; that migration has not been made.
- Configure `CORS_ORIGINS` and `NODE_ENV=production` for deployed environments; the local Vite origins are only development defaults.

## Data model

- A **User** has a role (`USER` or `ADMIN`) and can have many bookings.
- An **Event** has a unique event code and can have many bookings.
- A **Booking** belongs to exactly one user and one event.
- Booking rows store ticket count, status, booking time, and the total price at purchase. The saved total does not change if the event price changes later.
- Foreign keys use restrictive deletion so booking history is preserved. Event deletion is rejected when booking records exist.

## Prerequisites

- Node.js 20 or newer and npm.
- PostgreSQL 16 or newer.
- Git.

## Local setup

### 1. Configure PostgreSQL

Create separate development and test databases, for example:

```sql
CREATE DATABASE event_ticket_booking;
CREATE DATABASE event_ticket_booking_test;
```

In `backend`, copy `.env.example` to `.env` and set your own database credentials, a long random `JWT_SECRET`, and administrator seed values. Keep `.env` local; it is ignored by Git.

```powershell
Copy-Item backend\.env.example backend\.env
```

`CORS_ORIGINS` is a comma-separated allowlist of browser origins. The example allows the local Vite development origins; set `NODE_ENV=production` and configure the deployed frontend origin(s) in production. No browser origins are allowed when running in production without `CORS_ORIGINS`. If deploying behind a reverse proxy, configure Express `trust proxy` only for the actual trusted proxy hops so login rate limiting can identify request IPs correctly.

`TEST_DATABASE_URL` must point to a dedicated test database. Tests do not use an in-memory database.

### 2. Install and initialize the backend

```powershell
Set-Location backend
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

The API listens on `http://localhost:4000`. The seed script creates/promotes the administrator specified in `.env` and applies the configured password; it never includes a default password. `ADMIN_PASSWORD` must follow the same 12-character and weak-password rules as user registration. Re-running the seed script updates that admin password to match `ADMIN_PASSWORD`.

### 3. Install and start the frontend

In another terminal:

```powershell
Set-Location frontend
npm install
npm run dev
```

The frontend defaults to `http://localhost:4000/api`. To change it, set `VITE_API_URL` in the frontend environment (for example `http://localhost:4000/api`).

## Database migrations

Create a migration after changing `backend/prisma/schema.prisma`:

```powershell
Set-Location backend
npx prisma migrate dev --name describe_the_change
npm run db:generate
```

Apply committed migrations in a deployed environment with:

```powershell
npx prisma migrate deploy
```

Some PostgreSQL check constraints are represented directly in SQL migration files because Prisma schema syntax does not model those checks.

## API

The API endpoint list, request/response notes, and authorization requirements are in [docs/api.md](./docs/api.md).

## Tests and validation

Backend tests use the separate PostgreSQL database configured by `TEST_DATABASE_URL`:

```powershell
Set-Location backend
npm test
npm run test:coverage
npm run build
```

Frontend:

```powershell
Set-Location frontend
npm test
npm run test:coverage
npm run lint
npm run build
```

Latest verified report (2026-12-13):

| Area | Test files | Tests | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|---:|---:|
| Backend | 14 | 90 | 84.52% | 67.64% | 100% | 84.52% |
| Frontend | 13 | 35 | 81.39% | 67.19% | 83.67% | 82.35% |

These figures were measured with `npm run test:coverage` in each project after the latest regression tests.

## Screenshots

These screenshots were captured from the running local application. The authenticated pages use temporary event and booking fixtures in the isolated test database and are shown at a tablet-sized viewport.

![Gather login page](./docs/screenshots/login.png)

![Gather registration page](./docs/screenshots/register.png)

![Gather event browsing](./docs/screenshots/events-home.png)

![Gather event details and booking](./docs/screenshots/event-details.png)

![Gather my bookings](./docs/screenshots/my-bookings.png)

![Gather Admin event management](./docs/screenshots/admin-events.png)

## My AI Usage

I used two AI tools during the development of Gather: **ChatGPT** and **GitHub Copilot**.

### ChatGPT
I used ChatGPT for:
- Understanding the assessment requirements and breaking the project into manageable tasks.
- Discussing application architecture, backend design, validation, and database behavior.
- Preparing prompts and step-by-step implementation plans.
- Troubleshooting errors and understanding test failures.
- Reviewing code changes, test results, coverage reports, and build output.

### GitHub Copilot
I used GitHub Copilot during development in VS Code for:
- Code suggestions and implementation assistance.
- Generating and improving parts of the application code and tests.
- Helping with repetitive coding tasks and identifying possible improvements.

### Reflection

AI tools helped accelerate development, explore implementation approaches, and identify issues. However, AI-generated suggestions were not always correct and required review and correction. For example, development involved resolving Prisma configuration compatibility, TypeScript module issues, stale generated test files, error-handler registration, and test database fixture problems.

I reviewed the implementation and used automated tests, coverage reports, linting, and production builds to validate the project. I remain responsible for the submitted code and understand that I must be able to explain the architecture, authentication, authorization, validation, database transactions, and concurrency handling during the assessment interview.

AI assistance was part of the development process; the project should not be represented as entirely manually authored.

### Conversation History

The assessment requires complete, unedited AI conversation histories. These will be provided in the `prompts/` directory using the original exports or public share links. No reconstructed or fabricated conversation transcripts are included.
