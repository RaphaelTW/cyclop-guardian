import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as ScreenCapture from 'expo-screen-capture';
import { Platform, View } from 'react-native';
import { GuardianProvider, useGuardian } from '@/providers/GuardianProvider';
import { UpdateProvider } from '@/providers/UpdateProvider';
import LockedScreen from './locked';

function Gate() {
  const { phase, theme, poke, security } = useGuardian();
  useEffect(() => {
    if (security.captureProtection) ScreenCapture.preventScreenCaptureAsync('guardian').catch(() => {});
    else ScreenCapture.allowScreenCaptureAsync('guardian').catch(() => {});
    if (Platform.OS === 'ios') ScreenCapture.enableAppSwitcherProtectionAsync(1).catch(() => {});
    return () => { ScreenCapture.allowScreenCaptureAsync('guardian').catch(() => {}); };
  }, [security.captureProtection]);
  return <>
    <StatusBar style={theme.dark ? 'light' : 'dark'} />
    <View onTouchStart={phase === 'UNLOCKED' ? poke : undefined} style={{ flex: 1 }}>
      {phase === 'UNLOCKED' ? <Stack screenOptions={{ headerShown: false }} /> : <LockedScreen />}
    </View>
  </>;
}

export default function RootLayout() {
  return <SafeAreaProvider><GuardianProvider><UpdateProvider><Gate /></UpdateProvider></GuardianProvider></SafeAreaProvider>;
}
