import React from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '@/lib/auth-context';
import { AuthScreen } from '@/screens/auth-screen';
import { LobbyScreen } from '@/screens/lobby-screen';

export default function IndexRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 bg-slate-950 items-center justify-center">
        <ActivityIndicator size="large" color="#60A5FA" />
      </View>
    );
  }

  return user ? <LobbyScreen /> : <AuthScreen />;
}
