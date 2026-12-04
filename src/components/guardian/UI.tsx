import React from 'react';
import { Pressable, ScrollView, Text, TextInput, TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGuardian } from '@/providers/GuardianProvider';

export function Screen({ title, children, scroll = true }: { title: string; children: React.ReactNode; scroll?: boolean }) {
  const { theme } = useGuardian();
  const insets = useSafeAreaInsets();
  const body = <View style={{ paddingHorizontal: 20, paddingBottom: 24, gap: 16 }}>
    <Text accessibilityRole="header" style={{ fontSize: 34, fontWeight: '700', letterSpacing: -0.7,
      color: theme.text, marginTop: 16 }}>{title}</Text>{children}</View>;
  return scroll ? <ScrollView style={{ flex: 1, backgroundColor: theme.background }}
    contentContainerStyle={{ paddingTop: insets.top, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
    {body}</ScrollView> : <View style={{ flex: 1, paddingTop: insets.top,
      backgroundColor: theme.background }}>{body}</View>;
}

export function Label({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) {
  const { theme } = useGuardian();
  return <Text style={{ fontSize: 15, lineHeight: 21, color: muted ? theme.secondaryText : theme.text }}>{children}</Text>;
}

export function Button({ title, onPress, secondary = false, danger = false, disabled = false }:
  { title: string; onPress: () => void; secondary?: boolean; danger?: boolean; disabled?: boolean }) {
  const { theme } = useGuardian();
  return <Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled} onPress={onPress}
    style={({ pressed }) => ({ minHeight: 48, borderRadius: 13, alignItems: 'center',
      justifyContent: 'center', paddingHorizontal: 14, opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
      backgroundColor: secondary ? theme.surface : danger ? theme.danger : theme.primary,
      borderWidth: secondary ? 1 : 0, borderColor: theme.border })}>
    <Text style={{ color: secondary ? theme.primary : danger ? theme.onDanger : theme.onPrimary, fontSize: 16,
      fontWeight: '600' }}>{title}</Text></Pressable>;
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const { theme } = useGuardian();
  return <View style={{ gap: 6 }}><Text style={{ color: theme.secondaryText, fontSize: 13,
    fontWeight: '600' }}>{label}</Text><TextInput {...props} placeholderTextColor={theme.tertiaryText}
    style={[{ minHeight: 48, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
      backgroundColor: theme.input, borderColor: theme.border, borderWidth: 1,
      color: theme.text, fontSize: 16 }, props.style]} /></View>;
}

export function Card({ children }: { children: React.ReactNode }) {
  const { theme } = useGuardian();
  return <View style={{ backgroundColor: theme.surface, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: theme.border, padding: 16, gap: 12 }}>{children}</View>;
}

export function Row({ title, detail, onPress }: { title: string; detail?: string; onPress: () => void }) {
  const { theme } = useGuardian();
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({
    minHeight: 52, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.divider,
    opacity: pressed ? 0.6 : 1, flexDirection: 'row', alignItems: 'center', gap: 8 })}>
    <Text style={{ color: theme.text, fontSize: 16, flex: 1 }}>{title}</Text>
    {detail ? <Text style={{ color: theme.secondaryText }}>{detail}</Text> : null}
    <Text aria-hidden style={{ color: theme.tertiaryText, fontSize: 22 }}>›</Text>
  </Pressable>;
}
