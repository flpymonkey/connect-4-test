import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  Share,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Connect4Board } from '@/components/connect4-board';
import { useAuth } from '@/lib/auth-context';
import type { GameRow } from '@/lib/database.types';
import {
  fetchGame,
  makeMove,
  rematchGame,
  subscribeToGame,
} from '@/lib/games';
import { supabase } from '@/lib/supabase';

interface GameScreenProps {
  gameId: string;
}

export function GameScreen({ gameId }: GameScreenProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [game, setGame] = useState<GameRow | null>(null);
  const [loadedGameId, setLoadedGameId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [rematching, setRematching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loading = loadedGameId !== gameId;

  useEffect(() => {
    let active = true;

    fetchGame(gameId)
      .then((row) => {
        if (active) {
          setGame(row);
          setError(null);
          setLoadedGameId(gameId);
        }
      })
      .catch((err) => {
        if (active) {
          setGame(null);
          setError(err instanceof Error ? err.message : 'Failed to load game');
          setLoadedGameId(gameId);
        }
      });

    const channel = subscribeToGame(gameId, (updated) => {
      if (active) {
        setGame(updated);
      }
    });

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [gameId]);

  const mySlot: 1 | 2 | null =
    game && user
      ? game.player1_id === user.id
        ? 1
        : game.player2_id === user.id
          ? 2
          : null
      : null;

  const isMyTurn =
    Boolean(game) &&
    game?.status === 'active' &&
    mySlot !== null &&
    game.current_turn === mySlot;

  const handleDropColumn = async (col: number) => {
    if (!game || !isMyTurn || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const updated = await makeMove(game.id, col);
      setGame(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Move failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRematch = async () => {
    if (!game || rematching) return;
    setError(null);
    setRematching(true);
    try {
      const next = await rematchGame(game.id);
      router.replace(`/game/${next.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rematch failed');
    } finally {
      setRematching(false);
    }
  };

  const handleShareCode = async () => {
    if (!game) return;
    const message = `Join my Connect 4 match with room code: ${game.join_code}`;
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(game.join_code).catch(() => {});
      return;
    }
    await Share.share({ message }).catch(() => {});
  };

  const renderStatusText = () => {
    if (!game) return '';
    if (game.status === 'waiting') {
      return 'Waiting for opponent to join...';
    }
    if (game.status === 'finished') {
      if (!game.winner_slot) return "It's a Draw!";
      if (game.winner_slot === mySlot) return 'You Win!';
      return game.winner_slot === 1 ? 'Red Wins!' : 'Yellow Wins!';
    }
    if (isMyTurn) {
      return `Your Turn (${mySlot === 1 ? 'Red' : 'Yellow'})`;
    }
    return `Opponent's Turn (${game.current_turn === 1 ? 'Red' : 'Yellow'})`;
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View className="w-full max-w-lg self-center gap-4">
          {/* Top Bar */}
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => router.replace('/')}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 active:bg-slate-800"
            >
              <Text className="text-slate-200 font-semibold text-sm">
                ← Lobby
              </Text>
            </Pressable>

            {game ? (
              <Pressable
                onPress={handleShareCode}
                className="flex-row items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 active:bg-slate-800"
              >
                <Text className="text-slate-400 text-xs font-semibold uppercase">
                  Code
                </Text>
                <Text
                  testID="room-join-code"
                  className="text-white font-extrabold tracking-widest text-sm"
                >
                  {game.join_code}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {loading ? (
            <View className="py-20 items-center">
              <ActivityIndicator size="large" color="#60A5FA" />
            </View>
          ) : !game ? (
            <View className="bg-red-500/15 border border-red-500/40 rounded-2xl p-5">
              <Text className="text-red-200 text-center">
                {error ?? 'Game not found.'}
              </Text>
            </View>
          ) : (
            <>
              {/* Player Badges */}
              <View className="flex-row gap-3">
                <View
                  className={`flex-1 flex-row items-center gap-2.5 p-3 rounded-2xl border ${
                    game.status === 'active' && game.current_turn === 1
                      ? 'bg-red-500/15 border-red-400'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <View className="w-5 h-5 rounded-full bg-red-500" />
                  <Text className="text-white font-bold text-sm">
                    Red {mySlot === 1 ? '(You)' : ''}
                  </Text>
                </View>

                <View
                  className={`flex-1 flex-row items-center gap-2.5 p-3 rounded-2xl border ${
                    game.status === 'active' && game.current_turn === 2
                      ? 'bg-yellow-400/15 border-yellow-300'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <View className="w-5 h-5 rounded-full bg-yellow-400" />
                  <Text className="text-white font-bold text-sm">
                    Yellow {mySlot === 2 ? '(You)' : ''}
                  </Text>
                </View>
              </View>

              {/* Turn / Result Banner */}
              <View
                testID={
                  game.status === 'finished'
                    ? 'game-result-banner'
                    : 'turn-banner'
                }
                className={`rounded-2xl px-4 py-3.5 items-center border ${
                  game.status === 'finished'
                    ? game.winner_slot === mySlot
                      ? 'bg-emerald-500/20 border-emerald-400'
                      : 'bg-slate-900 border-slate-700'
                    : isMyTurn
                      ? 'bg-blue-600/25 border-blue-400'
                      : 'bg-slate-900 border-slate-800'
                }`}
              >
                <Text className="text-white font-extrabold text-lg">
                  {renderStatusText()}
                </Text>
              </View>

              {/* Board */}
              <Connect4Board
                board={game.board}
                winningCells={game.winning_cells}
                canPlay={isMyTurn}
                submitting={submitting}
                mySlot={mySlot}
                onDropColumn={handleDropColumn}
              />

              {/* Rematch */}
              {game.status === 'finished' ? (
                <Pressable
                  testID="rematch-button"
                  disabled={rematching}
                  onPress={handleRematch}
                  className="bg-emerald-600 active:bg-emerald-500 py-3.5 rounded-2xl items-center mt-1"
                >
                  {rematching ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white font-bold text-base">
                      {game.next_game_id ? 'Join Rematch →' : 'Play Rematch'}
                    </Text>
                  )}
                </Pressable>
              ) : null}

              {error ? (
                <View className="bg-red-500/15 border border-red-500/40 rounded-xl p-3">
                  <Text className="text-red-300 text-sm text-center">
                    {error}
                  </Text>
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
