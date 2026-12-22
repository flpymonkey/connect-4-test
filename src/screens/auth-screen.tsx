import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/lib/auth-context';
import { isSupabaseConfigured } from '@/lib/supabase';

export function AuthScreen() {
  const { signInAsGuest, signInWithEmail, signUpWithEmail } = useAuth();
  const [nickname, setNickname] = useState('');
  const [mode, setMode] = useState<'guest' | 'signin' | 'signup'>('guest');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGuest = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInAsGuest(nickname);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Guest sign-in failed';
      if (msg.toLowerCase().includes('anonymous')) {
        setError(
          'Guest sign-in needs Anonymous Sign-Ins enabled in Supabase Dashboard -> Authentication -> Sign In / Providers. You can also use Sign Up / Sign In right now.',
        );
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleEmailAuth = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter both email and password.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password, nickname || email.split('@')[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <View className="w-full max-w-md self-center">
            <View className="items-center mb-8">
              <View className="flex-row gap-2 mb-3">
                <View className="w-7 h-7 rounded-full bg-red-500" />
                <View className="w-7 h-7 rounded-full bg-yellow-400" />
              </View>
              <Text className="text-3xl font-extrabold text-white tracking-tight">
                Connect 4 Arena
              </Text>
              <Text className="text-slate-400 mt-1 text-center">
                Cross-platform multiplayer powered by Expo + Supabase
              </Text>
            </View>

            {!isSupabaseConfigured ? (
              <View className="bg-amber-500/15 border border-amber-400/50 rounded-2xl p-4 mb-5">
                <Text className="text-amber-300 font-bold mb-1">
                  Supabase Environment Not Configured
                </Text>
                <Text className="text-amber-100/90 text-sm leading-5">
                  Copy .env.example to .env and set EXPO_PUBLIC_SUPABASE_URL and
                  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then restart Metro.
                </Text>
              </View>
            ) : null}

            <View className="bg-slate-900 border border-slate-800 rounded-3xl p-5 gap-4">
              <View className="flex-row bg-slate-950 rounded-2xl p-1">
                {(['guest', 'signin', 'signup'] as const).map((tab) => (
                  <Pressable
                    key={tab}
                    onPress={() => {
                      setMode(tab);
                      setError(null);
                    }}
                    className={`flex-1 py-2 rounded-xl items-center ${
                      mode === tab ? 'bg-blue-600' : 'bg-transparent'
                    }`}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        mode === tab ? 'text-white' : 'text-slate-400'
                      }`}
                    >
                      {tab === 'guest'
                        ? 'Guest'
                        : tab === 'signin'
                          ? 'Sign In'
                          : 'Sign Up'}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {mode !== 'signin' ? (
                <View>
                  <Text className="text-slate-300 text-xs font-semibold mb-1.5 uppercase">
                    Nickname (optional)
                  </Text>
                  <TextInput
                    testID="nickname-input"
                    value={nickname}
                    onChangeText={setNickname}
                    placeholder="Player One"
                    placeholderTextColor="#64748B"
                    maxLength={32}
                    className="bg-slate-950 text-white border border-slate-800 rounded-xl px-4 py-3 text-base"
                  />
                </View>
              ) : null}

              {mode === 'guest' ? (
                <Pressable
                  testID="guest-signin-button"
                  disabled={busy || !isSupabaseConfigured}
                  onPress={handleGuest}
                  className={`py-3.5 rounded-2xl items-center ${
                    busy || !isSupabaseConfigured
                      ? 'bg-blue-600/40'
                      : 'bg-blue-600 active:bg-blue-500'
                  }`}
                >
                  {busy ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white font-bold text-base">
                      Play Instantly as Guest
                    </Text>
                  )}
                </Pressable>
              ) : (
                <View className="gap-3">
                  <View>
                    <Text className="text-slate-300 text-xs font-semibold mb-1.5 uppercase">
                      Email
                    </Text>
                    <TextInput
                      testID="email-input"
                      value={email}
                      onChangeText={setEmail}
                      placeholder="you@example.com"
                      placeholderTextColor="#64748B"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      className="bg-slate-950 text-white border border-slate-800 rounded-xl px-4 py-3 text-base"
                    />
                  </View>
                  <View>
                    <Text className="text-slate-300 text-xs font-semibold mb-1.5 uppercase">
                      Password
                    </Text>
                    <TextInput
                      testID="password-input"
                      value={password}
                      onChangeText={setPassword}
                      placeholder="••••••••"
                      placeholderTextColor="#64748B"
                      secureTextEntry
                      className="bg-slate-950 text-white border border-slate-800 rounded-xl px-4 py-3 text-base"
                    />
                  </View>
                  <Pressable
                    testID="email-submit-button"
                    disabled={busy || !isSupabaseConfigured}
                    onPress={handleEmailAuth}
                    className={`py-3.5 rounded-2xl items-center mt-1 ${
                      busy || !isSupabaseConfigured
                        ? 'bg-blue-600/40'
                        : 'bg-blue-600 active:bg-blue-500'
                    }`}
                  >
                    {busy ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text className="text-white font-bold text-base">
                        {mode === 'signin' ? 'Sign In' : 'Create Account'}
                      </Text>
                    )}
                  </Pressable>
                </View>
              )}

              {error ? (
                <View className="bg-red-500/15 border border-red-500/40 rounded-xl p-3">
                  <Text className="text-red-300 text-sm">{error}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
