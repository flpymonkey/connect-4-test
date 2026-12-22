import { Redirect, useLocalSearchParams } from 'expo-router';
import React from 'react';

import { useAuth } from '@/lib/auth-context';
import { GameScreen } from '@/screens/game-screen';

export default function GameRoute() {
  const { user, loading } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();

  if (!loading && !user) {
    return <Redirect href="/" />;
  }

  if (!id || typeof id !== 'string') {
    return <Redirect href="/" />;
  }

  return <GameScreen gameId={id} />;
}
