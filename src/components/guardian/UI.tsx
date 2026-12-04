import React, { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGuardian } from '@/providers/GuardianProvider';
import { Icon, IconName } from './Icon';

export function Screen({ title, subtitle, children, scroll = true, action, onBack }:
  React.PropsWithChildren<{ title: string; subtitle?: string; scroll?: boolean; action?: React.ReactNode; onBack?: () => void }>) {
  const { theme } = useGuardian();
  const insets = useSafeAreaInsets();
  const body = <View style={{ paddingHorizontal: 20, paddingBottom: Math.max(28, insets.bottom), gap: 22 }}>
    {onBack ? <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={onBack}
      hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', minHeight: 44, marginLeft: -8 }}>
      <Icon name="chevron-back" color={theme.primary} size={27} />
      <Text style={{ color: theme.primary, fontSize: 17 }}>Voltar</Text>
    </Pressable> : null}
    <View style={{ gap: 5, marginTop: onBack ? -12 : 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 34, lineHeight: 41,
          fontWeight: '700', letterSpacing: 0.35, flex: 1 }}>{title}</Text>
        {action}
      </View>
      {subtitle ? <Text style={{ color: theme.secondaryText, fontSize: 15, lineHeight: 20 }}>{subtitle}</Text> : null}
    </View>
    {children}
  </View>;
  return scroll ? <ScrollView style={{ flex: 1, backgroundColor: theme.background }}
    contentContainerStyle={{ paddingTop: insets.top, flexGrow: 1 }} keyboardShouldPersistTaps="handled"
    showsVerticalScrollIndicator={false}>{body}</ScrollView> :
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: theme.background }}>{body}</View>;
}

export function Label({ children, muted = false }: React.PropsWithChildren<{ muted?: boolean }>) {
  const { theme } = useGuardian();
  return <Text style={{ fontSize: muted ? 13 : 17, lineHeight: muted ? 18 : 23,
    letterSpacing: muted ? -0.08 : -0.3, color: muted ? theme.secondaryText : theme.text }}>{children}</Text>;
}

export function Button({ title, onPress, secondary = false, danger = false, disabled = false, icon }:
  { title: string; onPress: () => void; secondary?: boolean; danger?: boolean; disabled?: boolean; icon?: IconName }) {
  const { theme } = useGuardian();
  const color = secondary ? (danger ? theme.danger : theme.primary) : danger ? theme.onDanger : theme.onPrimary;
  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled }}
    disabled={disabled} onPress={onPress} style={({ pressed }) => ({ minHeight: 50, borderRadius: 14,
      flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', padding: 12,
      opacity: disabled ? 0.4 : pressed ? 0.65 : 1,
      backgroundColor: secondary ? theme.secondarySurface : danger ? theme.danger : theme.primary })}>
    {icon ? <Icon name={icon} size={21} color={color} /> : null}
    <Text style={{ color, fontSize: 17, fontWeight: '600', letterSpacing: -0.3, textAlign: 'center' }}>{title}</Text>
  </Pressable>;
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const { theme } = useGuardian();
  return <View style={{ gap: 7 }}>
    <Text style={{ color: theme.secondaryText, fontSize: 13, fontWeight: '500', marginLeft: 2 }}>{label}</Text>
    <TextInput {...props} accessibilityLabel={props.accessibilityLabel ?? label} placeholderTextColor={theme.tertiaryText}
      selectionColor={theme.primary} underlineColorAndroid="transparent"
      style={[{ minHeight: 46, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 11,
        backgroundColor: theme.input, color: theme.text, fontSize: 17, letterSpacing: -0.3,
        textAlignVertical: props.multiline ? 'top' : 'center' }, props.style]} />
  </View>;
}

export function SearchField({ value, onChangeText }: { value: string; onChangeText(value: string): void }) {
  const { theme } = useGuardian();
  return <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 40, paddingHorizontal: 11,
    borderRadius: 11, backgroundColor: theme.secondarySurface }}>
    <Icon name="search" size={19} color={theme.secondaryText} />
    <TextInput accessibilityLabel="Pesquisar por nome" value={value} onChangeText={onChangeText} placeholder="Buscar"
      autoCorrect={false} autoCapitalize="none" clearButtonMode="while-editing" selectionColor={theme.primary}
      placeholderTextColor={theme.secondaryText} underlineColorAndroid="transparent"
      style={{ flex: 1, minHeight: 40, fontSize: 17, color: theme.text, letterSpacing: -0.3 }} />
    {value ? <Pressable accessibilityRole="button" accessibilityLabel="Limpar pesquisa" onPress={() => onChangeText('')} hitSlop={13}>
      <Icon name="close-circle" color={theme.secondaryText} size={19} />
    </Pressable> : null}
  </View>;
}

export function Card({ children, flush = false }: React.PropsWithChildren<{ flush?: boolean }>) {
  const { theme } = useGuardian();
  return <View style={{ backgroundColor: theme.surface, borderRadius: 14, overflow: 'hidden',
    padding: flush ? 0 : 16, gap: flush ? 0 : 14 }}>{children}</View>;
}

export function Section({ title, footer, children, flush = false }:
  React.PropsWithChildren<{ title?: string; footer?: string; flush?: boolean }>) {
  const { theme } = useGuardian();
  return <View style={{ gap: 8 }}>
    {title ? <Text style={{ color: theme.secondaryText, fontSize: 13, letterSpacing: 0.2,
      paddingHorizontal: 16 }}>{title.toLocaleUpperCase('pt-BR')}</Text> : null}
    <Card flush={flush}>{children}</Card>
    {footer ? <Text style={{ color: theme.secondaryText, fontSize: 13, lineHeight: 18, paddingHorizontal: 16 }}>{footer}</Text> : null}
  </View>;
}

export function Row({ title, detail, onPress, icon, iconColor = '#007AFF', last = false, selected = false, danger = false }:
  { title: string; detail?: string; onPress: () => void; icon?: IconName; iconColor?: string; last?: boolean; selected?: boolean; danger?: boolean }) {
  const { theme } = useGuardian();
  return <Pressable accessibilityRole="button" accessibilityState={selected ? { selected } : undefined}
    onPress={onPress} style={({ pressed }) => ({ paddingLeft: 16, backgroundColor: pressed ? theme.secondarySurface : theme.surface })}>
    <View style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 16,
      borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: theme.divider }}>
      {icon ? <View style={{ width: 30, height: 30, borderRadius: 7, backgroundColor: iconColor,
        alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} color="#FFFFFF" size={20} /></View> : null}
      <Text style={{ color: danger ? theme.danger : theme.text, fontSize: 17, letterSpacing: -0.3, flex: 1, paddingVertical: 12 }}>{title}</Text>
      {detail ? <Text style={{ color: theme.secondaryText, fontSize: 16, maxWidth: '40%' }} numberOfLines={1}>{detail}</Text> : null}
      <Icon name={selected ? 'checkmark' : 'chevron-forward'} color={selected ? theme.primary : theme.tertiaryText} size={selected ? 23 : 17} />
    </View>
  </Pressable>;
}

export function Toggle({ value, onValueChange, label, disabled = false }:
  { value: boolean; onValueChange(value: boolean): void; label: string; disabled?: boolean }) {
  const { theme } = useGuardian();
  const [progress] = useState(() => new Animated.Value(value ? 1 : 0));
  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: value ? 1 : 0, duration: 160, useNativeDriver: true,
      isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [progress, value]);
  return <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value, disabled }}
    aria-checked={value} aria-disabled={disabled}
    hitSlop={7} disabled={disabled} onPress={() => onValueChange(!value)}
    style={{ width: 51, height: 31, borderRadius: 16, padding: 2, backgroundColor: value ? theme.success : theme.divider,
      opacity: disabled ? 0.45 : 1 }}>
    <Animated.View style={{ width: 27, height: 27, borderRadius: 14, backgroundColor: '#FFFFFF',
      transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }],
      boxShadow: '0 2px 4px rgba(0,0,0,0.18)' }} />
  </Pressable>;
}

export function ToggleRow({ title, value, onValueChange, last = false }:
  { title: string; value: boolean; onValueChange(value: boolean): void; last?: boolean }) {
  const { theme } = useGuardian();
  return <View style={{ marginLeft: 16, paddingRight: 16, minHeight: 52, flexDirection: 'row', gap: 16,
    alignItems: 'center', borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: theme.divider }}>
    <Text style={{ flex: 1, color: theme.text, fontSize: 17, lineHeight: 22, paddingVertical: 12 }}>{title}</Text>
    <Toggle value={value} onValueChange={onValueChange} label={title} />
  </View>;
}

export function SegmentedControl<T extends string | number>({ value, options, onChange, label }:
  { value: T; options: readonly { value: T; label: string }[]; onChange(value: T): void; label: string }) {
  const { theme } = useGuardian();
  return <View accessibilityRole="tablist" accessibilityLabel={label}
    style={{ flexDirection: 'row', padding: 3, borderRadius: 10, backgroundColor: theme.secondarySurface }}>
    {options.map(option => <Pressable key={option.value} accessibilityRole="tab" accessibilityLabel={option.label}
      accessibilityState={{ selected: option.value === value }} aria-selected={option.value === value}
      onPress={() => onChange(option.value)} hitSlop={{ top: 5, bottom: 5 }}
      style={{ flex: 1, minHeight: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 8,
        backgroundColor: option.value === value ? theme.surface : 'transparent',
        boxShadow: option.value === value ? '0 1px 4px rgba(0,0,0,0.12)' : undefined }}>
      <Text style={{ color: theme.text, fontSize: 13, fontWeight: option.value === value ? '600' : '400', padding: 5 }}>{option.label}</Text>
    </Pressable>)}
  </View>;
}
