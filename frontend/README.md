# Gather frontend

The Gather frontend is a React, TypeScript, and Tailwind CSS application for event discovery, ticket booking, and administration.

## Requirements

- Node.js 20 or newer
- npm
- The Gather backend running at `http://localhost:4000`

## Setup

From this directory:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend defaults to `http://localhost:4000/api`. Change `VITE_API_URL` in `.env` if the backend uses another base URL.

## Routes

| Route | Access | Purpose |
|---|---|---|
| `/login` | Public | Sign in |
| `/register` | Public | Create a user account |
| `/` | Authenticated | Browse and search upcoming events |
| `/events/:id` | Authenticated | View event details and book tickets |
| `/bookings` | Authenticated | View and cancel the signed-in user’s eligible bookings |
| `/admin/events` | Admin | Manage events and add seats |
| `/admin/events/new` | Admin | Create an event |
| `/admin/events/:id/edit` | Admin | Edit an event |

Admins retain the same event-booking and own-bookings access as regular users. The backend remains the authorization boundary.

## Validation

```powershell
npm test
npm run test:coverage
npm run lint
npm run build
```

Latest verified frontend coverage (2026-12-13): **13 test files, 35 tests**; statements **81.39%**, branches **67.19%**, functions **83.67%**, and lines **82.35%**. Tests use mocked API services for page behavior; the backend integration suite verifies persistence and authorization separately.
