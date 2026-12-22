import type { RealtimeChannel } from '@supabase/supabase-js';

import type { GameRow } from './database.types';
import { supabase } from './supabase';

export async function createGame(): Promise<GameRow> {
  const { data, error } = await supabase.rpc('create_game');
  if (error) throw new Error(error.message);
  return data;
}

export async function joinGame(joinCode: string): Promise<GameRow> {
  const { data, error } = await supabase.rpc('join_game', {
    p_join_code: joinCode,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function makeMove(gameId: string, col: number): Promise<GameRow> {
  const { data, error } = await supabase.rpc('make_move', {
    p_game_id: gameId,
    p_col: col,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function rematchGame(gameId: string): Promise<GameRow> {
  const { data, error } = await supabase.rpc('rematch_game', {
    p_game_id: gameId,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchGame(gameId: string): Promise<GameRow> {
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .eq('id', gameId)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchRecentGames(limit = 10): Promise<GameRow[]> {
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export function subscribeToGame(
  gameId: string,
  onUpdate: (game: GameRow) => void,
): RealtimeChannel {
  return supabase
    .channel(`game:${gameId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'games',
        filter: `id=eq.${gameId}`,
      },
      (payload) => {
        if (payload.new) {
          onUpdate(payload.new as GameRow);
        }
      },
    )
    .subscribe();
}
