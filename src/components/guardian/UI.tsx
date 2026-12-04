import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGuardian } from '@/providers/GuardianProvider';
import { Icon, IconName } from './Icon';
import { ThinMaterial, useReducedMotion } from './Material';
import { GlassMaterial } from './GlassMaterial';
import { useTabChrome } from './TabChrome';

export function Screen({ title, subtitle, children, scroll = true, action, onBack }:
  React.PropsWithChildren<{ title: string; subtitle?: string; scroll?: boolean; action?: React.ReactNode; onBack?: () => void }>) {
  const { theme } = useGuardian();
  const insets = useSafeAreaInsets();
  const chrome = useTabChrome();
  const body = <View style={{ paddingHorizontal: 20, paddingBottom: Math.max(28, insets.bottom, chrome?.bottomPadding ?? 0), gap: 22 }}>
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
  const content = <>
    {icon ? <Icon name={icon} size={21} color={color} /> : null}
    <Text style={{ color, fontSize: 17, fontWeight: '600', letterSpacing: -0.3, textAlign: 'center' }}>{title}</Text>
  </>;
  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled }}
    disabled={disabled} onPress={onPress} style={({ pressed }) => ({ minHeight: 48, borderRadius: 26,
      flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', padding: 12,
      opacity: disabled ? 0.4 : pressed ? 0.65 : 1,
      backgroundColor: secondary ? 'transparent' : danger ? theme.danger : theme.primary })}>
    {secondary ? <GlassMaterial pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 26 }} /> : null}
    {content}
  </Pressable>;
}

const GroupedField = createContext(false);
export function FieldGroup({ children }: React.PropsWithChildren) {
  const { theme } = useGuardian();
  return <GroupedField.Provider value><View style={{ borderRadius: 26, overflow: 'hidden', backgroundColor: theme.surface }}>
    {React.Children.toArray(children).map((child, index) => <View key={index}>
      {index ? <View style={{ marginHorizontal: 16, height: StyleSheet.hairlineWidth, backgroundColor: theme.divider }} /> : null}
      {child}
    </View>)}
  </View></GroupedField.Provider>;
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const { theme } = useGuardian();
  const grouped = useContext(GroupedField);
  const [focused, setFocused] = useState(false);
  const [clearing, setClearing] = useState(false);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const canClear = (focused || clearing) && !!props.value && !!props.onChangeText && !props.secureTextEntry && props.editable !== false;
  const field = <View style={{ flexDirection: 'row', alignItems: props.multiline ? 'flex-start' : 'center',
    minHeight: grouped ? 52 : 44, borderRadius: grouped ? 0 : 13,
    paddingHorizontal: grouped ? 16 : 13, backgroundColor: grouped ? 'transparent' : theme.input }}>
    <TextInput {...props} ref={input} accessibilityLabel={props.accessibilityLabel ?? label}
      placeholder={props.placeholder ?? label} placeholderTextColor={theme.fieldPlaceholder}
      clearButtonMode="never" onFocus={event => { setFocused(true); props.onFocus?.(event); }}
      onBlur={event => { setFocused(false); props.onBlur?.(event); }}
      selectionColor={theme.primary} underlineColorAndroid="transparent"
      style={[{ flex: 1, minWidth: 0, minHeight: props.multiline ? 96 : grouped ? 52 : 44, paddingVertical: 12,
        color: theme.text, fontSize: 17, fontWeight: '500', letterSpacing: -0.43,
        textAlignVertical: props.multiline ? 'top' : 'center' }, props.style]} />
    {canClear ? <Pressable accessibilityRole="button" accessibilityLabel={`Limpar ${label}`} hitSlop={3}
      onPointerDown={event => { setClearing(true); event.preventDefault(); }} onTouchStart={() => setClearing(true)}
      onPointerCancel={() => setClearing(false)} onTouchCancel={() => setClearing(false)}
      onPressIn={() => setClearing(true)} onPressOut={() => setClearing(false)}
      onPress={() => { setClearing(false); props.onChangeText?.(''); input.current?.focus(); }}
      style={{ width: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
      <Icon name="close-circle" color={theme.fieldPlaceholder} size={17} />
    </Pressable> : null}
  </View>;
  if (grouped) return field;
  return <View style={{ gap: 7 }}>
    <Text style={{ color: theme.secondaryText, fontSize: 13, fontWeight: '500', marginLeft: 2 }}>{label}</Text>
    {field}
  </View>;
}

export function SearchField({ value, onChangeText }: { value: string; onChangeText(value: string): void }) {
  const { theme } = useGuardian();
  return <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 40, paddingHorizontal: 11,
    borderRadius: 22, backgroundColor: theme.input }}>
    <Icon name="search" size={19} color={theme.secondaryText} />
    <TextInput accessibilityLabel="Pesquisar por nome" value={value} onChangeText={onChangeText} placeholder="Buscar"
      autoCorrect={false} autoCapitalize="none" clearButtonMode="never" selectionColor={theme.primary}
    placeholderTextColor={theme.secondaryText} underlineColorAndroid="transparent"
      style={{ flex: 1, minHeight: 44, fontSize: 17, color: theme.text, letterSpacing: -0.43 }} />
    {value ? <Pressable accessibilityRole="button" accessibilityLabel="Limpar pesquisa" onPress={() => onChangeText('')} hitSlop={13}>
      <Icon name="close-circle" color={theme.secondaryText} size={19} />
    </Pressable> : null}
  </View>;
}

export function Card({ children, flush = false }: React.PropsWithChildren<{ flush?: boolean }>) {
  return <ThinMaterial style={{ borderRadius: 26,
    padding: flush ? 0 : 16, gap: flush ? 0 : 14 }}>{children}</ThinMaterial>;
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

export function Row({ title, detail, onPress, icon, iconColor = '#0088FF', last = false, selected = false, danger = false }:
  { title: string; detail?: string; onPress: () => void; icon?: IconName; iconColor?: string; last?: boolean; selected?: boolean; danger?: boolean }) {
  const { theme } = useGuardian();
  return <Pressable accessibilityRole="button" accessibilityState={selected ? { selected } : undefined}
    onPress={onPress} style={({ pressed }) => ({ paddingLeft: 16, backgroundColor: pressed ? theme.secondarySurface : 'transparent' })}>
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
  const reducedMotion = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  const [progress] = useState(() => new Animated.Value(value ? 1 : 0));
  const [pressProgress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: value ? 1 : 0, duration: reducedMotion ? 0 : 200, useNativeDriver: true,
      isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [progress, value, reducedMotion]);
  useEffect(() => {
    const animation = Animated.timing(pressProgress, { toValue: pressed && !disabled ? 1 : 0,
      duration: reducedMotion ? 0 : 140, useNativeDriver: true });
    animation.start(); return () => animation.stop();
  }, [pressProgress, pressed, disabled, reducedMotion]);
  return <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value, disabled }}
    aria-checked={value} aria-disabled={disabled}
    hitSlop={{ left: 8, right: 8 }} disabled={disabled} onPress={() => onValueChange(!value)}
    onPressIn={() => setPressed(true)} onPressOut={() => setPressed(false)}
    style={{ width: 64, minHeight: 44, flexShrink: 0, justifyContent: 'center', opacity: disabled ? 0.45 : 1 }}>
    <View style={{ height: 28, borderRadius: 14, backgroundColor: value ? theme.success : theme.switchOff }}>
      <Animated.View style={{ position: 'absolute', left: 2, top: 2, width: 38, height: 24, borderRadius: 12,
        backgroundColor: pressed ? 'rgba(255,255,255,0.70)' : '#FFFFFF',
        borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.9)',
        transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, 22] }) },
          { scaleX: pressProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 60 / 38] }) },
          { scaleY: pressProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 40 / 24] }) }],
        boxShadow: '0 2px 5px rgba(0,0,0,0.16), inset 0 1px 1px rgba(255,255,255,0.9)' }} />
    </View>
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
  return <View style={{ minHeight: 44, justifyContent: 'center' }}><View accessibilityRole="tablist" accessibilityLabel={label}
    style={{ flexDirection: 'row', padding: 3, borderRadius: 24, backgroundColor: theme.input }}>
    {options.map(option => <Pressable key={option.value} accessibilityRole="tab" accessibilityLabel={option.label}
      accessibilityState={{ selected: option.value === value }} aria-selected={option.value === value}
      onPress={() => onChange(option.value)} hitSlop={{ top: 5, bottom: 5 }}
      style={{ flex: 1, minHeight: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 20,
        backgroundColor: option.value === value ? theme.surface : 'transparent',
        boxShadow: option.value === value ? '0 1px 4px rgba(0,0,0,0.12)' : undefined }}>
      <Text style={{ color: theme.text, fontSize: 13, fontWeight: option.value === value ? '600' : '400', padding: 5 }}>{option.label}</Text>
    </Pressable>)}
  </View></View>;
}
