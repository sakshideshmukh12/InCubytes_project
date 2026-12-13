# API Reference

Base URL: `http://localhost:4000/api`

Protected endpoints require:

```http
Authorization: Bearer <access-token>
```

Errors use JSON, normally `{ "error": "..." }`. Request validation errors also include a `details` object. Malformed JSON request bodies return `400`.

## Authentication

### `POST /auth/register`

Public. Body:

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "StrongPass123"
}
```

Returns `201` with a public user object. Passwords must contain at least 12 characters and common weak passwords are rejected. Duplicate email returns `409`.

### `POST /auth/login`

Public. Body: `{ "email": "alex@example.com", "password": "StrongPass123" }`.

Returns `200` with `{ "accessToken": "...", "user": { ... } }`. Invalid credentials return `401` with a generic message.

Login requests are limited to 10 attempts per IP observed by the API in a 15-minute window. Further requests return `429`. The limiter is in-memory per process; multi-instance deployments need a shared store, and deployments behind a proxy must configure trusted proxy hops accurately.

## Events

### `GET /events`

Authenticated user. Lists only events whose start time is in the future, ordered by start time.

### `GET /events/search`

Authenticated user. Optional query parameters:

- `name`, `venue`, `category` — case-insensitive partial match.
- `from`, `to` — ISO-8601 datetime bounds.
- `minPrice`, `maxPrice` — non-negative numeric bounds.

Only upcoming events are returned.

### `GET /events/:id`

Authenticated user. Returns event details or `404`.

### `POST /events`

Administrator only. Body:

```json
{
  "code": "MUSIC-2030",
  "name": "Summer Music Festival",
  "venue": "Riverside Park",
  "category": "Music",
  "startsAt": "2030-07-12T18:00:00.000Z",
  "ticketPrice": 49.5,
  "availableSeats": 120
}
```

Returns `201`; duplicate event code returns `409`.

### `PUT /events/:id`

Administrator only. Accepts one or more editable event fields. The available seat count is managed through the add-seats endpoint.

### `DELETE /events/:id`

Administrator only. Returns `204` when deleted. Events with any booking history cannot be deleted (`409`).

### `POST /events/:id/add-seats`

Administrator only. Body: `{ "seats": 50 }`. `seats` must be a positive integer.

### `POST /events/:id/book`

Authenticated user. Body: `{ "tickets": 2 }`. Ticket count must be a positive integer. Past events and insufficient availability are rejected. Returns `201` with the booking and related event.

## Bookings

### `GET /bookings/me`

Authenticated user. Returns only that user’s bookings, newest first.

### `POST /bookings/:id/cancel`

Authenticated booking owner only. Cancels a confirmed booking before the event starts and restores the seats. A second cancellation returns `409`.

## Health

### `GET /health`

Returns the API status.
