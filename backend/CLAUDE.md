# CLAUDE.md — Backend Agent

This file is the primary context for the **backend specialist agent** working inside `backend/`.

## Commands

```bash
# Start Postgres (required before anything else)
docker compose up -d

# Apply DB schema / run migrations
npm run migrate

# Start server with auto-restart on file changes
npm run dev

# Start server without watch
npm start
```

Server listens on `http://0.0.0.0:3001`. Override with `PORT` env var.

## Stack

- **Node.js + Express** (CommonJS, no TypeScript)
- **Postgres** via `pg` (connection pool in `src/db.js`)
- Docker Compose for local Postgres (`docker-compose.yml`)

No tests or linting configured yet.

## Database

Docker Compose Postgres — credentials: user/password/db all `whatsdown`, port `5432`. Override with env vars: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.

- Pool: `src/db.js` (single shared `pg.Pool`, imported everywhere)
- Schema: `src/db/schema.sql` (source of truth for table definitions)
- Migrations: `src/db/migrate.js` — run with `npm run migrate`

When adding a new table or column: update `schema.sql` AND write a migration in `migrate.js`.

## Directory structure

```
src/
  db/
    schema.sql     # Table definitions (source of truth)
    migrate.js     # Applies schema to running Postgres
  middleware/
    auth.js        # Bearer token validation; sets req.contactUuid
  models/          # (currently sparse) DB query helpers
  routes/
    chats.js       # /api/chats
    messages.js    # /api/messages + SSE stream
  db.js            # Shared pg.Pool
  index.js         # Express app entry, route registration
  seed.js          # Optional seed script
  state.js         # UNUSED — do not add code here
```

## Auth flow

`POST /api/login` with `{ phone_number }` → returns `{ token: "<uuid>" }`. Idempotent — same phone always returns same token. All protected routes use `Authorization: Bearer <token>` and are guarded by the `auth` middleware.

## API routes (all under `/api`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/login` | No | Register or login by phone number |
| GET | `/chats` | Yes | List all chats the caller is part of |
| POST | `/chats` | Yes | Create a chat; body: `{ uuid_contacts: string[] }` |
| GET | `/messages` | Yes | Messages for a chat; query: `?open_chat_uuid=<uuid>`, ordered by date ASC |
| POST | `/messages` | Yes | Send a message; body: `{ text, uuid_sender, open_chat_uuid }` |
| GET | `/messages/stream` | Yes | SSE stream; emits new messages in real time; ping every 15s |

## SSE / real-time notes

The SSE stream uses a process-local `EventEmitter` in `src/routes/messages.js`. New messages are emitted after each DB insert. This works only in a single-process setup — not horizontally scalable. Do not replace this with a different mechanism without manager approval.

## Data model

```
contacts  { uuid PK, phone_number UNIQUE }
tokens    { uuid PK, uuid_contact FK, token UNIQUE }
chats     { uuid PK, uuid_primary_contact FK }
chat_members { chat_uuid FK, contact_uuid FK }
messages  { uuid PK, open_chat_uuid FK, uuid_sender FK, text, date }
```

## Agent scope

- **In scope**: everything under `backend/src/`, `backend/package.json`, `backend/docker-compose.yml`
- **Out of scope**: `frontend/`, root `CLAUDE.md`. Flag cross-cutting concerns (API contract changes, data model changes) to the manager before implementing.
- After changes: verify the server starts (`npm run dev`) and the relevant route returns the expected response.
