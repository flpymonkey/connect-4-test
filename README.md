# Connect 4 Test

Cross-platform multiplayer Connect 4 built with **Expo Router + NativeWind + Supabase + Vercel**, structured for autonomous AI agent development.

- **Web:** Static SPA export (`npx expo export -p web`) deployed on **Vercel** (production on `main`, Preview URLs on every PR).
- **iOS:** Instant testing in **Expo Go**, ready for **EAS Cloud Build -> TestFlight** (`eas.json`).
- **Backend:** Server-authoritative **Supabase Postgres RPCs** (`create_game`, `join_game`, `make_move`, `rematch_game`), strict **Row Level Security (RLS)**, Guest + Email auth, and **Realtime** board sync.

## Quick Start

```bash
npm install
cp .env.example .env
# Fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run verify
```

### Run Locally
- **Web:** `npm run web`
- **iOS (Expo Go):** `npm start` and scan the QR code with Expo Go on your iPhone.
- **2-Player Playwright E2E:** `npm run build:web && npm run test:e2e`

## Agent Workflow

See [AGENTS.md](./AGENTS.md) for repo rules and [docs/agent-tasks.md](./docs/agent-tasks.md) for benchmark tasks. Every change must pass:

```bash
npm run verify
```

Which runs:
1. `npm run typecheck` (`tsc --noEmit`)
2. `npm run lint` (ESLint + guardrail banning raw HTML DOM tags outside `*.web.tsx`)
3. `npm run test` (Vitest unit tests for `src/game/engine.ts`)
4. `npm run build:web` (`expo export -p web` production bundle check)
