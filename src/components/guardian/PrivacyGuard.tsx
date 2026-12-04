import React, { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { configureScreenPrivacy } from '@/security/privacy';

interface Props extends React.PropsWithChildren {
  captureProtection: boolean;
  backgroundColor: string;
  onProtectionError(): void;
}

export function PrivacyGuard({ children, captureProtection, backgroundColor, onProtectionError }: Props) {
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [focused, setFocused] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [request, setRequest] = useState({ captureProtection, attempt: 0 });
  const [result, setResult] = useState<{ attempt: number; success: boolean } | null>(null);
  if (request.captureProtection !== captureProtection) {
    setRequest({ captureProtection, attempt: request.attempt + 1 });
  }

  useEffect(() => {
    let live = true;
    configureScreenPrivacy(request.captureProtection).then(() => {
      if (live) { setResult({ attempt: request.attempt, success: true }); setInitialized(true); }
    }).catch(() => {
      if (live) { setResult({ attempt: request.attempt, success: false }); onProtectionError(); }
    });
    return () => { live = false; };
  }, [request, onProtectionError]);

  useEffect(() => {
    const subscriptions = [AppState.addEventListener('change', state => setActive(state === 'active'))];
    if (Platform.OS === 'android') {
      subscriptions.push(AppState.addEventListener('blur', () => setFocused(false)),
        AppState.addEventListener('focus', () => setFocused(true)));
    }
    return () => subscriptions.forEach(subscription => subscription.remove());
  }, []);

  const pending = result?.attempt !== request.attempt;
  const failed = !pending && !result?.success;
  const hidden = !active || !focused || pending || failed;
  return <View style={{ flex: 1, backgroundColor }}>
    {initialized ? <View testID="private-content" pointerEvents={hidden ? 'none' : 'auto'}
      accessibilityElementsHidden={hidden} importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      style={{ flex: 1, opacity: hidden ? 0 : 1 }}>{children}</View> : null}
    {hidden ? <View testID="privacy-cover" accessibilityViewIsModal
      style={[StyleSheet.absoluteFill, { backgroundColor: '#0B090D', alignItems: 'center', justifyContent: 'center', gap: 16 }]}>
      {failed ? <>
        <Text style={{ color: '#FFFFFF', textAlign: 'center', padding: 24 }}>Não foi possível ativar a proteção de tela.</Text>
        <Pressable accessibilityRole="button" onPress={() => setRequest(value => ({ ...value, attempt: value.attempt + 1 }))}>
          <Text style={{ color: '#FFFFFF', padding: 16 }}>Tentar novamente</Text>
        </Pressable>
      </> : pending ? <ActivityIndicator color="#D9A94F" /> :
        <Text style={{ color: '#FFFFFF' }}>Ciclope Guardian</Text>}
    </View> : null}
  </View>;
}
