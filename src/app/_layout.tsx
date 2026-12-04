import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { GuardianProvider, useGuardian } from '@/providers/GuardianProvider';
import { UpdateProvider } from '@/providers/UpdateProvider';
import LockedScreen from './locked';
import { PrivacyGuard } from '@/components/guardian/PrivacyGuard';
import { AlertProvider } from '@/providers/AlertProvider';
import { MaterialProvider } from '@/components/guardian/Material';

function Gate() {
  const { phase, theme, poke } = useGuardian();
  return <>
    <StatusBar style={theme.dark ? 'light' : 'dark'} />
    <View onTouchStart={phase === 'UNLOCKED' ? poke : undefined} style={{ flex: 1 }}>
      {phase === 'UNLOCKED' ? <Stack screenOptions={{ headerShown: false }} /> : <LockedScreen />}
    </View>
  </>;
}

function ProtectedApplication() {
  const { theme, security, lock } = useGuardian();
  return <PrivacyGuard captureProtection={security.captureProtection} backgroundColor={theme.background} onProtectionError={lock}>
    <MaterialProvider><AlertProvider><UpdateProvider><Gate /></UpdateProvider></AlertProvider></MaterialProvider>
  </PrivacyGuard>;
}

export default function RootLayout() {
  return <SafeAreaProvider><GuardianProvider><ProtectedApplication /></GuardianProvider></SafeAreaProvider>;
}
