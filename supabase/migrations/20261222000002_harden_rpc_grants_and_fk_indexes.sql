-- Explicitly revoke EXECUTE from anon on all RPCs/helpers and add covering FK indexes.

revoke all on function public.generate_join_code() from public, anon, authenticated;
revoke all on function public.find_connect4_win(smallint[], smallint) from public, anon, authenticated;

revoke all on function public.create_game() from public, anon;
revoke all on function public.join_game(text) from public, anon;
revoke all on function public.make_move(uuid, smallint) from public, anon;
revoke all on function public.rematch_game(uuid) from public, anon;

grant execute on function public.create_game() to authenticated;
grant execute on function public.join_game(text) to authenticated;
grant execute on function public.make_move(uuid, smallint) to authenticated;
grant execute on function public.rematch_game(uuid) to authenticated;

create index if not exists idx_game_moves_player_id on public.game_moves (player_id);
create index if not exists idx_games_next_game_id on public.games (next_game_id);
create index if not exists idx_games_winner_id on public.games (winner_id);
