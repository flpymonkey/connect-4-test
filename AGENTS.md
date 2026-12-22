This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx @expo/agent-cli install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx @expo/agent-cli start              # start the dev server
npx @expo/agent-cli lint               # lint
npx tsc --noEmit            # typecheck
npx @expo/agent-cli doctor             # diagnose dependency and config issues
npx @expo/agent-cli install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx @expo/agent-cli run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Project Architecture & Agent Guardrails (Connect 4 Test)

This repository is a cross-platform multiplayer Connect 4 app targeting **Vercel Web** (`expo export -p web`) and **iOS** (**Expo Go** -> **EAS Cloud Build / TestFlight**), backed by **Supabase** (Auth + Postgres RPCs + Realtime).

### Hard Rules for Agents
1. **Always pass the verification gate before finishing:**
   ```bash
   npm run verify   # runs: typecheck + lint + unit tests + web production export
   ```
2. **Preserve iOS + Web parity (no raw HTML tags):**
   - Never use raw DOM tags (`<div>`, `<button>`, `<span>`, `<input>`, `<p>`) inside `src/` unless the file ends in `.web.tsx`. ESLint enforces this rule.
   - Use NativeWind (`className`) with React Native primitives (`View`, `Text`, `Pressable`, `TextInput`).
3. **Preserve Expo Go compatibility:**
   - Do **not** install npm packages that require custom native code or config plugins unless the user explicitly asks to graduate to EAS Development Builds.
   - Always install Expo/RN packages with `npx @expo/agent-cli install <pkg>`.
4. **Server-authoritative Supabase backend:**
   - Clients must **never** directly `INSERT`/`UPDATE` `public.games` or `public.game_moves`. All mutations go through row-locked Postgres RPCs (`create_game`, `join_game`, `make_move`, `rematch_game`).
   - Keep `src/game/engine.ts` pure and 100% unit-tested (`src/game/engine.test.ts`), mirroring the server rules.
   - All SQL migrations in `supabase/migrations/` must be **strictly additive** (never destructive `DROP`/`TRUNCATE` against the shared dev Cloud DB without explicit user approval).
   - Enable RLS on every `public` table, use `TO authenticated` (never deprecated `auth.role()`), set `SET search_path = ''` on functions, and regenerate `src/lib/database.types.ts` whenever the schema changes.
5. **Branch & PR workflow:**
   - Do not commit directly to `main`. Create a feature branch (`agent/<task>`), verify with `npm run verify`, and open a PR (`gh pr create`) to generate a Vercel Preview deployment.
6. **Folder layout:**
   - `src/app/` — Expo Router routes ONLY (no components/helpers here).
   - `src/screens/` — Screen bodies rendered by routes.
   - `src/components/` — Reusable cross-platform UI components.
   - `src/game/` — Pure TypeScript Connect 4 logic + colocated unit tests.
   - `src/lib/` — Supabase client, platform storage (`storage.ts` / `storage.web.ts`), generated DB types, typed RPC helpers.
   - `supabase/migrations/` — Versioned SQL migrations.
   - `e2e/` — Playwright 2-player multiplayer tests (`npm run test:e2e`).

<!-- BEGIN EXPO AGENT CLI MANAGED BLOCK -->
<!-- Generated by `npx @expo/agent-cli agents:setup`. Everything inside the markers is overwritten on the next run. -->

## Commands

For the operations listed below, use `@expo/agent-cli` in place of the equivalent commands elsewhere in this file or in loaded skills. Use `bunx` instead of `npx` when `bun.lock` is present.

- `npx @expo/agent-cli status` — the SDK version, the native directories, whether Expo Go can run the app, and suggested next steps
- `npx @expo/agent-cli install <pkg>` — install a package at the version this SDK wants, and report what it changes natively. `install --fix` repairs incompatible versions.
- `npx @expo/agent-cli dev --ios` (or `--android` or `--web`) — get the app onto a device: it prints the plan, then runs it, and builds only when the project needs a build. Add `--plan` to print the steps without running them.
- If Metro is running when you add a platform-specific file (such as `*.web.ts`) or add, edit, or remove Metro config, run `npx @expo/agent-cli dev:stop` and repeat the original dev or start command before checking the app.
- `npx @expo/agent-cli smoke --ios` (or `--android`) — the gate before you are done: the dev server bundles, the app is up, and nothing threw. It also saves a screenshot of the app and prints its path; open it to check what the screen shows.

For everything else, run `npx @expo/agent-cli help workflow`: the other commands in order, the exit codes, and the `--json` contract. `npx @expo/agent-cli help <command>` gives the options and examples of one command.

## Expo docs

- `npx @expo/agent-cli docs:search <query>` detects the project’s SDK, downloads missing docs, and returns ranked matches with local file paths and line numbers.
- `npx @expo/agent-cli docs:sync` downloads or refreshes the docs without a search.

Both commands print the docs root and the selected SDK’s API reference directory. Skip other SDKs under `versions/`. Prefer local files over web requests. For `https://docs.expo.dev/<path>.md`, open `<path>.md` under the docs root.

## Devices

Each worktree gets its own device: `dev` and `smoke` create or reuse a simulator or emulator bound to this worktree, and `navigate` and the `runtime:*` commands use that device. Agents in parallel worktrees do not share one.
Run `npx @expo/agent-cli dev --ios` (or `--android`) before `navigate`, `runtime:reload` or `runtime:stop`, or they refuse with `NO_BOUND_DEVICE` and name the command. Never boot, shut down or delete a simulator named `agent-cli …` yourself, and never kill an emulator instance started with `-read-only`; it may be bound to another worktree.

## Expo skills

For work on Expo apps or Expo Services, start with the `expo-overview` skill. If unavailable, ask the user whether to run `npx @expo/agent-cli agents:setup` to install Expo skills for their user account. Then read any relevant package skills listed below.

<!-- BEGIN EXPO PACKAGE SKILLS -->

## Package skills

No package skills are available.

Run `npx @expo/agent-cli skills:sync` after changing dependencies to refresh this index. Run `npx @expo/agent-cli skills:list` to see available package skills.

<!-- END EXPO PACKAGE SKILLS -->

Commands end with a `Suggested next:` section — suggested follow-up commands, not required steps. Run one only when it serves your current goal.

## Feedback

If an Expo tool, skill, or doc leaves you guessing, forces a workaround, or gives incorrect guidance, offer to send feedback with `npx @expo/agent-cli feedback`.

Never include secrets or personal data. Show the user the message and get their consent before sending. If they decline, do not ask again this session.

<!-- END EXPO AGENT CLI MANAGED BLOCK -->
