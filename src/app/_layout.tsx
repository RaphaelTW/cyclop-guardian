import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { GuardianProvider, useGuardian } from '@/providers/GuardianProvider';
import { UpdateProvider } from '@/providers/UpdateProvider';
import LockedScreen from './locked';
import { PrivacyGuard } from '@/components/guardian/PrivacyGuard';

function Gate() {
  const { phase, theme, poke, security, lock } = useGuardian();
  return <PrivacyGuard captureProtection={security.captureProtection} backgroundColor={theme.background}
    onProtectionError={lock}>
    <StatusBar style={theme.dark ? 'light' : 'dark'} />
    <View onTouchStart={phase === 'UNLOCKED' ? poke : undefined} style={{ flex: 1 }}>
      {phase === 'UNLOCKED' ? <Stack screenOptions={{ headerShown: false }} /> : <LockedScreen />}
    </View>
  </PrivacyGuard>;
}

export default function RootLayout() {
  return <SafeAreaProvider><GuardianProvider><UpdateProvider><Gate /></UpdateProvider></GuardianProvider></SafeAreaProvider>;
}
