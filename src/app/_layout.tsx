import '../global.css';

import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from '@/lib/auth-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#020617' },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="game/[id]" />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
