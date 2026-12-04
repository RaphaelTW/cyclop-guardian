import React, { createContext, useContext, useEffect, useRef } from 'react';
import { AccessibilityInfo, ActivityIndicator, BackHandler, findNodeHandle, Keyboard, Platform, Pressable,
  ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGuardian } from '@/providers/GuardianProvider';
import { ThinMaterial } from './Material';

export interface DialogButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
}

const BlurTarget = createContext<React.RefObject<React.ComponentRef<typeof View> | null> | undefined>(undefined);

// Same native window as the application: FLAG_SECURE and PrivacyGuard cover the dialog too.
export function DialogHost({ children, dialog }: React.PropsWithChildren<{
  dialog?: React.ReactNode;
}>) {
  const target = useRef<React.ComponentRef<typeof View>>(null);
  return <View style={{ flex: 1 }}>
    <BlurTargetView ref={target} style={{ flex: 1 }} pointerEvents={dialog ? 'none' : 'auto'}
      accessibilityElementsHidden={!!dialog} importantForAccessibility={dialog ? 'no-hide-descendants' : 'auto'}>
      {children}
    </BlurTargetView>
    <BlurTarget.Provider value={target}>{dialog}</BlurTarget.Provider>
  </View>;
}

export function AppDialog({ title, message, buttons, onPress, onDismiss, busy = false }:
  { title: string; message?: string; buttons: readonly DialogButton[]; onPress(index: number): void;
    onDismiss(): void; busy?: boolean }) {
  const blurTarget = useContext(BlurTarget);
  const { theme } = useGuardian();
  const { height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const heading = useRef<React.ComponentRef<typeof Text>>(null);
  useEffect(() => { Keyboard.dismiss(); }, []);
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => { if (!busy) onDismiss(); return true; });
    return () => listener.remove();
  }, [busy, onDismiss]);
  const horizontal = fontScale <= 1.2 && buttons.length === 2 && buttons.every(button => button.text.length <= 14);
  return <View style={[StyleSheet.absoluteFill, { zIndex: 1000, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 24, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16, backgroundColor: 'rgba(0,0,0,0.32)' }]}
    accessibilityViewIsModal onAccessibilityEscape={() => { if (!busy) onDismiss(); }}>
    <ThinMaterial blurTarget={blurTarget} style={{ width: '100%', maxWidth: 300, borderRadius: 20,
      borderWidth: StyleSheet.hairlineWidth, borderColor: theme.border,
      maxHeight: Math.max(120, height - insets.top - insets.bottom - 48),
      boxShadow: theme.dark ? '0 18px 48px rgba(0,0,0,0.45)' : '0 18px 48px rgba(0,0,0,0.25)' }}>
      <ScrollView bounces={false}>
      <View style={{ padding: 22, gap: 9, alignItems: 'center' }}>
        {busy ? <ActivityIndicator accessibilityLabel="Atualização em andamento" color={theme.primary} style={{ marginBottom: 5 }} /> : null}
        <Text ref={heading} accessibilityRole="header" onLayout={() => {
          if (Platform.OS === 'web') { heading.current?.focus(); return; }
          const handle = findNodeHandle(heading.current);
          if (handle) AccessibilityInfo.setAccessibilityFocus(handle);
        }} style={{ color: theme.text, fontSize: 17, lineHeight: 23, fontWeight: '600', textAlign: 'center', letterSpacing: -0.3 }}>{title}</Text>
        {message ? <Text style={{ color: theme.text, fontSize: 13, lineHeight: 18, textAlign: 'center' }}>{message}</Text> : null}
      </View>
      <View style={{ flexDirection: horizontal ? 'row' : 'column', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.divider }}>
        {buttons.map((button, index) => <Pressable key={`${index}:${button.text}`} accessibilityRole="button"
          accessibilityLabel={button.text} accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => onPress(index)}
          style={({ pressed }) => ({ minHeight: 48, paddingHorizontal: 14, paddingVertical: 13,
            alignItems: 'center', justifyContent: 'center', flex: horizontal ? 1 : undefined,
            borderLeftWidth: horizontal && index ? StyleSheet.hairlineWidth : 0,
            borderTopWidth: !horizontal && index ? StyleSheet.hairlineWidth : 0, borderColor: theme.divider,
            backgroundColor: pressed ? theme.secondarySurface : 'transparent', opacity: busy ? 0.4 : 1 })}>
          <Text style={{ color: button.style === 'destructive' ? theme.danger : theme.primary,
            fontSize: 17, lineHeight: 22, textAlign: 'center', fontWeight: button.style === 'cancel' ? '600' : '400' }}>{button.text}</Text>
        </Pressable>)}
      </View>
      </ScrollView>
    </ThinMaterial>
  </View>;
}
