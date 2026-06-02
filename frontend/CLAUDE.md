# CLAUDE.md — Frontend Agent

This file is the primary context for the **frontend specialist agent** working inside `frontend/`.

## Commands

```bash
npm run dev        # Start Vite dev server (port 5173, HMR enabled)
npm run build      # Type-check (tsc -b) then build for production
npm run lint       # ESLint with typescript-eslint + react-hooks + react-refresh
npm run preview    # Preview production build locally
```

No test runner is configured yet.

## Stack

- **React 19** with **TypeScript** (strict), bundled by **Vite 8**
- `@vitejs/plugin-react` (Oxc transformer)
- ESLint: `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`
- Plain CSS (no Tailwind, no CSS-in-JS, no utility framework)

## TypeScript rules

`tsconfig.app.json` enforces: `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `erasableSyntaxOnly`. Fix all TS errors before considering a task done — the build fails otherwise.

## Directory structure

```
src/
  api/          # (future) API client functions — one file per resource
  assets/       # Static assets
  components/   # Reusable UI components
  data/         # mockData.ts — hardcoded data used until backend is wired up
  pages/        # Page-level components
  types/        # index.ts — shared TypeScript types
  utils/        # Pure utility functions
  App.tsx       # Root component
  main.tsx      # Entry point
```

## Design system

WhatsApp Dark palette:
- Background: `#111b21`
- Surface (panels): `#1f2c34` / `#2a3942`
- Text primary: `#e9edef`
- Text secondary: `#8696a0`
- Accent green: `#00a884`
- Incoming bubble: `#202c33`
- Outgoing bubble: `#005c4b`

Match these exactly when adding UI. No new color tokens without manager approval.

## State management

All state is local `useState` — no Redux, Zustand, or Context for app state yet. Keep it that way unless the manager explicitly approves a global state change.

## API integration (not yet live)

When backend calls are needed, add them to `src/api/`. Each file should export typed async functions. Use `fetch` with `Authorization: Bearer <token>` header. The base URL is `http://localhost:3001`.

Current integration surface (from `src/types/index.ts`) must stay aligned with the backend data model:

```ts
Contact  { uuid, phone_number }
OpenChat { uuid, uuid_primary_contact, uuid_contacts[] }
Message  { uuid, open_chat_uuid, uuid_sender, text, date }
```

## Agent scope

- **In scope**: everything under `frontend/src/`, `frontend/index.html`, `frontend/vite.config.ts`, `frontend/eslint.config.js`
- **Out of scope**: `backend/`, root `CLAUDE.md`, shared config. Flag cross-cutting concerns to the manager.
- Run `npm run lint` and `npm run build` before reporting a task complete.
