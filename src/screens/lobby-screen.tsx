import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { normalizeJoinCode } from '@/game/engine';
import { useAuth } from '@/lib/auth-context';
import type { GameRow } from '@/lib/database.types';
import { createGame, fetchRecentGames, joinGame } from '@/lib/games';

export function LobbyScreen() {
  const router = useRouter();
  const { user, profile, signOut } = useAuth();
  const [joinCode, setJoinCode] = useState('');
  const [games, setGames] = useState<GameRow[]>([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [busyAction, setBusyAction] = useState<'create' | 'join' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadGames = useCallback(async () => {
    setLoadingGames(true);
    try {
      const list = await fetchRecentGames(8);
      setGames(list);
    } catch {
      // keep existing list
    } finally {
      setLoadingGames(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchRecentGames(8)
      .then((list) => {
        if (active) setGames(list);
      })
      .catch(() => {
        // ignore initial fetch errors
      })
      .finally(() => {
        if (active) setLoadingGames(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async () => {
    setError(null);
    setBusyAction('create');
    try {
      const game = await createGame();
      router.push(`/game/${game.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create room');
    } finally {
      setBusyAction(null);
    }
  };

  const handleJoin = async () => {
    setError(null);
    const normalized = normalizeJoinCode(joinCode);
    if (normalized.length !== 6) {
      setError('Enter a valid 6-character room code.');
      return;
    }
    setBusyAction('join');
    try {
      const game = await joinGame(normalized);
      setJoinCode('');
      router.push(`/game/${game.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join room');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={loadingGames}
            onRefresh={loadGames}
            tintColor="#60A5FA"
          />
        }
      >
        <View className="w-full max-w-lg self-center gap-5">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-2xl font-extrabold text-white">
                Connect 4 Lobby
              </Text>
              <Text className="text-slate-400 text-sm">
                Playing as{' '}
                <Text className="text-slate-200 font-semibold">
                  {profile?.display_name ?? user?.id.slice(0, 8)}
                </Text>
              </Text>
            </View>
            <Pressable
              testID="signout-button"
              onPress={signOut}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 active:bg-slate-800"
            >
              <Text className="text-slate-300 text-sm font-semibold">
                Sign Out
              </Text>
            </Pressable>
          </View>

          {/* Create Room */}
          <View className="bg-slate-900 border border-slate-800 rounded-3xl p-5 gap-3">
            <Text className="text-white text-lg font-bold">Start a Match</Text>
            <Text className="text-slate-400 text-sm">
              Create a private room and share the 6-character code with a friend.
            </Text>
            <Pressable
              testID="create-game-button"
              disabled={busyAction !== null}
              onPress={handleCreate}
              className="bg-blue-600 active:bg-blue-500 py-3.5 rounded-2xl items-center"
            >
              {busyAction === 'create' ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white font-bold text-base">
                  Create New Room
                </Text>
              )}
            </Pressable>
          </View>

          {/* Join Room */}
          <View className="bg-slate-900 border border-slate-800 rounded-3xl p-5 gap-3">
            <Text className="text-white text-lg font-bold">Join by Code</Text>
            <View className="flex-row gap-2.5">
              <TextInput
                testID="join-code-input"
                value={joinCode}
                onChangeText={(text) => setJoinCode(normalizeJoinCode(text))}
                placeholder="ABC123"
                placeholderTextColor="#64748B"
                autoCapitalize="characters"
                maxLength={6}
                className="flex-1 bg-slate-950 text-white border border-slate-800 rounded-xl px-4 py-3 text-base font-bold tracking-widest"
              />
              <Pressable
                testID="join-game-button"
                disabled={busyAction !== null}
                onPress={handleJoin}
                className="bg-emerald-600 active:bg-emerald-500 px-5 rounded-xl items-center justify-center"
              >
                {busyAction === 'join' ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-white font-bold text-base">Join</Text>
                )}
              </Pressable>
            </View>
          </View>

          {error ? (
            <View className="bg-red-500/15 border border-red-500/40 rounded-xl p-3">
              <Text className="text-red-300 text-sm">{error}</Text>
            </View>
          ) : null}

          {/* Recent Games */}
          <View className="gap-2.5">
            <Text className="text-slate-300 text-sm font-bold uppercase tracking-wider">
              Your Recent Matches
            </Text>
            {loadingGames ? (
              <View className="py-6 items-center">
                <ActivityIndicator color="#60A5FA" />
              </View>
            ) : games.length === 0 ? (
              <View className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 items-center">
                <Text className="text-slate-400 text-sm">
                  No matches yet. Create a room or join one above.
                </Text>
              </View>
            ) : (
              games.map((g) => {
                const statusColor =
                  g.status === 'active'
                    ? 'text-emerald-400'
                    : g.status === 'waiting'
                      ? 'text-amber-400'
                      : 'text-slate-400';

                return (
                  <Pressable
                    key={g.id}
                    onPress={() => router.push(`/game/${g.id}`)}
                    className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 flex-row items-center justify-between active:bg-slate-800"
                  >
                    <View>
                      <Text className="text-white font-bold text-base tracking-wider">
                        Room {g.join_code}
                      </Text>
                      <Text className={`text-xs font-semibold uppercase ${statusColor}`}>
                        {g.status}
                      </Text>
                    </View>
                    <Text className="text-blue-400 font-semibold text-sm">
                      Open →
                    </Text>
                  </Pressable>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
