-- Connect 4 Multiplayer initial schema, strict RLS, authoritative RPCs, and Realtime.
-- All game state transitions run inside row-locked RPCs so clients cannot directly
-- mutate board state or impersonate turns.

-- 1. Tables -------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 32),
  is_guest boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  join_code text not null unique check (join_code ~ '^[A-Z0-9]{6}$'),
  status text not null default 'waiting' check (status in ('waiting', 'active', 'finished')),
  player1_id uuid not null references auth.users (id) on delete cascade,
  player2_id uuid references auth.users (id) on delete set null,
  current_turn smallint not null default 1 check (current_turn in (1, 2)),
  board smallint[] not null default array_fill(0::smallint, array[42]) check (array_length(board, 1) = 42),
  winner_id uuid references auth.users (id) on delete set null,
  winner_slot smallint check (winner_slot in (1, 2)),
  winning_cells integer[] not null default '{}',
  next_game_id uuid references public.games (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.game_moves (
  id bigint generated always as identity primary key,
  game_id uuid not null references public.games (id) on delete cascade,
  player_id uuid not null references auth.users (id) on delete cascade,
  player_slot smallint not null check (player_slot in (1, 2)),
  col smallint not null check (col between 0 and 6),
  row smallint not null check (row between 0 and 5),
  move_number integer not null check (move_number >= 1),
  created_at timestamptz not null default now(),
  unique (game_id, move_number)
);

-- Indexes for foreign keys and participant lookups
create index if not exists idx_games_player1_id on public.games (player1_id);
create index if not exists idx_games_player2_id on public.games (player2_id);
create index if not exists idx_games_updated_at on public.games (updated_at desc);
create index if not exists idx_game_moves_game_id on public.game_moves (game_id, move_number);

-- 2. Row Level Security & Grants ----------------------------------------------

alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.game_moves enable row level security;

-- Lock down direct table mutations on games/game_moves; RPCs perform validated writes
revoke all on public.profiles from anon, authenticated;
revoke all on public.games from anon, authenticated;
revoke all on public.game_moves from anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select on public.games to authenticated;
grant select on public.game_moves to authenticated;

-- Profiles: authenticated users can view profiles of themselves or opponents in shared games,
-- and insert/update only their own profile.
create policy "profiles_select_self_or_opponent"
  on public.profiles
  for select
  to authenticated
  using (
    id = (select auth.uid())
    or exists (
      select 1
      from public.games g
      where (g.player1_id = (select auth.uid()) and g.player2_id = profiles.id)
         or (g.player2_id = (select auth.uid()) and g.player1_id = profiles.id)
    )
  );

create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Games: only participants can read their games (joining by code uses the join_game RPC)
create policy "games_select_participant"
  on public.games
  for select
  to authenticated
  using (
    player1_id = (select auth.uid())
    or player2_id = (select auth.uid())
  );

-- Game moves: only participants of the game can read its move history
create policy "game_moves_select_participant"
  on public.game_moves
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.games g
      where g.id = game_moves.game_id
        and (g.player1_id = (select auth.uid()) or g.player2_id = (select auth.uid()))
    )
  );

-- 3. Helper Functions & Authoritative RPCs ------------------------------------

create or replace function public.generate_join_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
  i integer;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, floor(random() * length(alphabet) + 1)::int, 1);
    end loop;
    exit when not exists (select 1 from public.games where join_code = code);
  end loop;
  return code;
end;
$$;

revoke all on function public.generate_join_code() from public;

create or replace function public.find_connect4_win(
  p_board smallint[],
  p_slot smallint
)
returns integer[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  rows_count constant integer := 6;
  cols_count constant integer := 7;
  r integer;
  c integer;
  d integer;
  dr integer;
  dc integer;
  nr integer;
  nc integer;
  line integer[];
  dirs constant integer[][] := array[
    array[0, 1],
    array[1, 0],
    array[1, 1],
    array[1, -1]
  ];
begin
  for r in 0..(rows_count - 1) loop
    for c in 0..(cols_count - 1) loop
      if p_board[r * cols_count + c + 1] <> p_slot then
        continue;
      end if;

      for d in 1..4 loop
        dr := dirs[d][1];
        dc := dirs[d][2];
        line := array[r * cols_count + c];
        nr := r + dr;
        nc := c + dc;

        while nr >= 0 and nr < rows_count and nc >= 0 and nc < cols_count
          and p_board[nr * cols_count + nc + 1] = p_slot loop
          line := array_append(line, nr * cols_count + nc);
          nr := nr + dr;
          nc := nc + dc;
        end loop;

        if array_length(line, 1) >= 4 then
          return line;
        end if;
      end loop;
    end loop;
  end loop;

  return '{}'::integer[];
end;
$$;

revoke all on function public.find_connect4_win(smallint[], smallint) from public;

-- RPC: create_game
create or replace function public.create_game()
returns public.games
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_game public.games;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  insert into public.games (join_code, player1_id)
  values (public.generate_join_code(), v_uid)
  returning * into v_game;

  return v_game;
end;
$$;

revoke all on function public.create_game() from public;
grant execute on function public.create_game() to authenticated;

-- RPC: join_game
create or replace function public.join_game(p_join_code text)
returns public.games
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(regexp_replace(coalesce(p_join_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_game public.games;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select *
    into v_game
  from public.games
  where join_code = v_code
  for update;

  if not found then
    raise exception 'Room not found for code %', v_code;
  end if;

  if v_game.player1_id = v_uid or v_game.player2_id = v_uid then
    return v_game;
  end if;

  if v_game.status <> 'waiting' or v_game.player2_id is not null then
    raise exception 'Room is already full';
  end if;

  update public.games
  set player2_id = v_uid,
      status = 'active',
      updated_at = now()
  where id = v_game.id
  returning * into v_game;

  return v_game;
end;
$$;

revoke all on function public.join_game(text) from public;
grant execute on function public.join_game(text) to authenticated;

-- RPC: make_move
create or replace function public.make_move(p_game_id uuid, p_col smallint)
returns public.games
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_game public.games;
  v_slot smallint;
  v_row integer := -1;
  r integer;
  v_board smallint[];
  v_win integer[];
  v_is_draw boolean := false;
  v_next_status text;
  v_next_turn smallint;
  v_winner_id uuid := null;
  v_winner_slot smallint := null;
  v_move_number integer;
  c integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_col is null or p_col < 0 or p_col > 6 then
    raise exception 'Invalid column %', p_col;
  end if;

  select *
    into v_game
  from public.games
  where id = p_game_id
  for update;

  if not found then
    raise exception 'Game not found';
  end if;

  if v_game.status <> 'active' then
    raise exception 'Game is not active';
  end if;

  if v_game.player1_id = v_uid then
    v_slot := 1;
  elsif v_game.player2_id = v_uid then
    v_slot := 2;
  else
    raise exception 'Not a participant in this game';
  end if;

  if v_game.current_turn <> v_slot then
    raise exception 'Not your turn';
  end if;

  v_board := v_game.board;

  for r in reverse 5..0 loop
    if v_board[r * 7 + p_col + 1] = 0 then
      v_row := r;
      exit;
    end if;
  end loop;

  if v_row = -1 then
    raise exception 'Column % is full', p_col;
  end if;

  v_board[v_row * 7 + p_col + 1] := v_slot;
  v_win := public.find_connect4_win(v_board, v_slot);

  if array_length(v_win, 1) >= 4 then
    v_next_status := 'finished';
    v_winner_id := v_uid;
    v_winner_slot := v_slot;
    v_next_turn := v_game.current_turn;
  else
    v_is_draw := true;
    for c in 0..6 loop
      if v_board[c + 1] = 0 then
        v_is_draw := false;
        exit;
      end if;
    end loop;

    if v_is_draw then
      v_next_status := 'finished';
      v_next_turn := v_game.current_turn;
    else
      v_next_status := 'active';
      v_next_turn := case when v_slot = 1 then 2 else 1 end;
    end if;
  end if;

  select coalesce(max(move_number), 0) + 1
    into v_move_number
  from public.game_moves
  where game_id = v_game.id;

  insert into public.game_moves (game_id, player_id, player_slot, col, row, move_number)
  values (v_game.id, v_uid, v_slot, p_col, v_row, v_move_number);

  update public.games
  set board = v_board,
      status = v_next_status,
      current_turn = v_next_turn,
      winner_id = v_winner_id,
      winner_slot = v_winner_slot,
      winning_cells = v_win,
      updated_at = now()
  where id = v_game.id
  returning * into v_game;

  return v_game;
end;
$$;

revoke all on function public.make_move(uuid, smallint) from public;
grant execute on function public.make_move(uuid, smallint) to authenticated;

-- RPC: rematch_game
create or replace function public.rematch_game(p_game_id uuid)
returns public.games
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_game public.games;
  v_next public.games;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select *
    into v_game
  from public.games
  where id = p_game_id
  for update;

  if not found then
    raise exception 'Game not found';
  end if;

  if v_game.player1_id <> v_uid and v_game.player2_id <> v_uid then
    raise exception 'Not a participant in this game';
  end if;

  if v_game.status <> 'finished' then
    raise exception 'Can only rematch a finished game';
  end if;

  if v_game.next_game_id is not null then
    select * into v_next from public.games where id = v_game.next_game_id;
    return v_next;
  end if;

  -- Swap starting slots for fairness
  insert into public.games (join_code, status, player1_id, player2_id, current_turn)
  values (
    public.generate_join_code(),
    'active',
    v_game.player2_id,
    v_game.player1_id,
    1
  )
  returning * into v_next;

  update public.games
  set next_game_id = v_next.id,
      updated_at = now()
  where id = v_game.id;

  return v_next;
end;
$$;

revoke all on function public.rematch_game(uuid) from public;
grant execute on function public.rematch_game(uuid) to authenticated;

-- 4. Realtime Publication -----------------------------------------------------

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'games'
  ) then
    alter publication supabase_realtime add table public.games;
  end if;
end;
$$;
