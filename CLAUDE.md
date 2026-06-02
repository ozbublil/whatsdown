# CLAUDE.md — WhatsDown Root (Manager Agent)

This file provides guidance to Claude Code when working at the monorepo root.

## Monorepo structure

WhatsDown is a WhatsApp-style messaging app with two sub-projects:

- [frontend/](frontend/) — React 19 + TypeScript + Vite UI
- [backend/](backend/) — Express.js + Postgres REST + SSE API

Each sub-project has its own `package.json`, `node_modules`, and `CLAUDE.md` with full context.

## Running both services

```bash
# Terminal 1 — backend (port 3001); Postgres must be running first
cd backend && docker compose up -d && npm run migrate && npm run dev

# Terminal 2 — frontend (Vite dev server, port 5173)
cd frontend && npm run dev
```

## Integration status

**The frontend and backend are not yet wired together.** The frontend currently renders hardcoded mock data from [frontend/src/data/mockData.ts](frontend/src/data/mockData.ts).

| Frontend action | Backend endpoint |
|----------------|-----------------|
| Login with phone number | `POST /api/login` → returns bearer token |
| Load chat list | `GET /api/chats` (auth required) |
| Load messages for a chat | `GET /api/messages?open_chat_uuid=<uuid>` |
| Send a message | `POST /api/messages` |
| Live message updates | `GET /api/messages/stream` (SSE) |

Bearer token from `/api/login` must be sent as `Authorization: Bearer <token>` on all subsequent requests.

## Data model

```
Contact  { uuid, phone_number }
OpenChat { uuid, uuid_primary_contact, uuid_contacts[] }
Message  { uuid, open_chat_uuid, uuid_sender, text, date }
```

Frontend types live in [frontend/src/types/index.ts](frontend/src/types/index.ts) and will need to align with these shapes when integration begins.

## Key architectural notes

- **Postgres persistence** — all data lives in Docker-based Postgres; schema in [backend/src/db/schema.sql](backend/src/db/schema.sql).
- **Frontend state is local `useState` only** — no global state manager yet.
- **Real-time delivery** uses SSE (`GET /api/messages/stream`) with a 15-second keep-alive ping. The frontend will need an `EventSource` connection.
- **Auth is phone-based with no passwords.** `/api/login` is idempotent.

---

## Multi-agent workflow

This repo uses a **manager + specialist** agent pattern:

| Agent | Scope | Context |
|-------|-------|---------|
| Manager (root) | Coordinates tasks, reviews results, reports to user | This file |
| Frontend agent | `frontend/` directory | `frontend/CLAUDE.md` |
| Backend agent | `backend/` directory | `backend/CLAUDE.md` |

### Manager protocol

When the user assigns a task:

1. **Decompose** — split into frontend work and/or backend work.
2. **Delegate** — spawn specialist agents (in parallel when independent) via `Agent` tool, scoped to their directory with worktree isolation when available.
3. **Review** — read the agent's diff/output; check for correctness, type safety, API contract alignment.
4. **Approve or iterate** — if changes are wrong, send the agent a correction; if correct, accept.
5. **Report** — summarize what changed and what's next for the user.

Sub-agents should never touch files outside their own directory (`frontend/` or `backend/`). Cross-cutting changes (e.g., shared types, API contracts) are coordinated by the manager.
