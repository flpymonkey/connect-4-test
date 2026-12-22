# Agent Benchmark Tasks

Use these scoped tasks to evaluate your agents across UI, state, Supabase SQL migrations, Realtime, and end-to-end verification.

## Level 1 — UI & Pure Logic
1. **Disc drop animation:** Animate dropped pieces falling from row 0 into their landing row using `react-native-reanimated` (must stay Expo Go compatible and pass `npm run verify`).
2. **Column hover / ghost preview:** Show a subtle translucent disc preview above the active column when it's your turn (hover on web, press-in on iOS).
3. **Sound / haptic feedback:** Add subtle haptics (`expo-haptics` — bundled in Expo Go) on piece drop and victory on iOS, safely no-op on Web.

## Level 2 — Full-Stack Supabase (Additive Migration + UI)
4. **Match history & win/loss stats:** Add a `History` screen listing the user's finished games from `public.games` and `public.game_moves` with a Win/Loss/Draw summary bar.
5. **Forfeit / resign button:** Add a `resign_game(p_game_id uuid)` Postgres RPC + migration + confirmation UI so either player can concede an active game cleanly.
6. **30-second turn timer:** Add a `turn_deadline timestamptz` column (additive migration), update `make_move` and add `claim_timeout(p_game_id uuid)` RPC, and show a live countdown on the board.

## Level 3 — Realtime Channels + E2E Verification
7. **Live emoji reactions:** Use Supabase Realtime **Broadcast** (no DB writes) so players can tap quick emoji reactions (`🔥`, `😮`, `👏`, `😅`) that float across both screens, and extend `e2e/multiplayer.spec.ts` to assert delivery.
8. **Online presence indicator:** Use Supabase Realtime **Presence** on the game channel to display whether the opponent is currently connected or away.
9. **Local vs. AI Bot mode:** Add a pure minimax Connect 4 AI inside `src/game/ai.ts` with unit tests so a single player can practice offline without touching Supabase.
