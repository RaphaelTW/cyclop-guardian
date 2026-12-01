import React, { useEffect } from 'react';
import { router, Stack } from 'expo-router';
import { View, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GuardianProvider, useGuardian } from '../src/providers/GuardianProvider';
import { UpdateProvider } from '../src/providers/UpdateProvider';
export const unstable_settings = { initialRouteName: 'locked' };
void SplashScreen.preventAutoHideAsync();
function Content() {
  const { state, theme, shield, touch } = useGuardian();
  useEffect(() => {
    if (state !== 'INITIALIZING') void SplashScreen.hideAsync();
    if (state === 'UNLOCKED') router.replace('/(tabs)/vault');
  }, [state]);
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }} onTouchStart={touch}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.primary,
          headerTitleStyle: { color: theme.text },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Protected guard={state !== 'UNLOCKED'}>
          <Stack.Screen name="locked" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={state === 'UNLOCKED'}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen
            name="credential/new"
            options={{ presentation: 'modal', title: 'Nova credencial' }}
          />
          <Stack.Screen
            name="credential/edit"
            options={{ presentation: 'modal', title: 'Editar credencial' }}
          />
          <Stack.Screen name="credential/details" options={{ title: 'Credencial' }} />
          <Stack.Screen name="settings/appearance" options={{ title: 'Aparência' }} />
          <Stack.Screen name="settings/security" options={{ title: 'Segurança' }} />
          <Stack.Screen name="settings/about" options={{ title: 'Sobre' }} />
        </Stack.Protected>
      </Stack>
      {shield && (
        <View
          accessibilityViewIsModal
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: theme.background,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text style={{ fontSize: 22, color: theme.text }}>Seu cofre está protegido.</Text>
        </View>
      )}
    </View>
  );
}
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GuardianProvider>
        <UpdateProvider>
          <Content />
        </UpdateProvider>
      </GuardianProvider>
    </SafeAreaProvider>
  );
}
