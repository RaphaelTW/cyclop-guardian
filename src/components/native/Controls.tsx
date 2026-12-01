import React from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useGuardian, friendlyError } from '../../providers/GuardianProvider';
import { metrics } from '../../themes/tokens';
export function showError(e: unknown) {
  Alert.alert('Ciclope Guardian', friendlyError(e));
}
export function Button({
  title,
  onPress,
  danger,
  disabled,
  testID,
}: {
  title: string;
  onPress: () => void;
  danger?: boolean;
  disabled?: boolean;
  testID?: string;
}) {
  const { theme, touch } = useGuardian();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={() => {
        touch();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: danger ? theme.danger : theme.primary,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
      ]}
    >
      <Text
        style={{
          color: theme.dark ? theme.background : theme.surface,
          fontSize: 17,
          fontWeight: '600',
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Page({ title, children }: React.PropsWithChildren<{ title: string }>) {
  const { theme } = useGuardian();
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
          {title}
        </Text>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
export function Group({ title, children }: React.PropsWithChildren<{ title?: string }>) {
  const { theme } = useGuardian();
  return (
    <View style={{ gap: 7, marginVertical: 10 }}>
      {title && (
        <Text
          accessibilityRole="header"
          style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginLeft: 14 }}
        >
          {title.toLocaleUpperCase('pt-BR')}
        </Text>
      )}
      <View
        style={{ backgroundColor: theme.surface, borderRadius: metrics.radius, overflow: 'hidden' }}
      >
        {children}
      </View>
    </View>
  );
}
export function Row({
  label,
  detail,
  onPress,
  danger,
  children,
}: React.PropsWithChildren<{
  label: string;
  detail?: string;
  onPress?: () => void;
  danger?: boolean;
}>) {
  const { theme, touch } = useGuardian();
  return (
    <Pressable
      disabled={!onPress}
      onPress={() => {
        touch();
        onPress?.();
      }}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[label, detail].filter(Boolean).join(', ')}
      style={{
        minHeight: metrics.row,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: theme.divider,
      }}
    >
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ color: danger ? theme.danger : theme.text, fontSize: 17 }}>{label}</Text>
        {detail && <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{detail}</Text>}
      </View>
      {children ??
        (onPress ? (
          <Text importantForAccessibility="no" style={{ color: theme.textTertiary, fontSize: 22 }}>
            ›
          </Text>
        ) : null)}
    </Pressable>
  );
}
export function Toggle({
  label,
  value,
  onChange,
  detail,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  detail?: string;
}) {
  const { theme, touch } = useGuardian();
  return (
    <Row label={label} detail={detail}>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={(value) => {
          touch();
          onChange(value);
        }}
        trackColor={{ true: theme.primary }}
      />
    </Row>
  );
}
export function Field({
  label,
  value,
  onChange,
  secret,
  multiline,
  maxLength,
  testID,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  secret?: boolean;
  multiline?: boolean;
  maxLength?: number;
  testID?: string;
}) {
  const { theme, touch } = useGuardian();
  return (
    <View style={{ gap: 7, marginVertical: 10 }}>
      <Text style={{ color: theme.textSecondary, fontSize: 14, fontWeight: '600' }}>{label}</Text>
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        value={value}
        onChangeText={(value) => {
          touch();
          onChange(value);
        }}
        secureTextEntry={secret}
        multiline={multiline}
        autoCorrect={false}
        autoCapitalize="none"
        autoComplete="off"
        textContentType="none"
        importantForAutofill="noExcludeDescendants"
        spellCheck={false}
        contextMenuHidden={secret}
        maxLength={maxLength}
        keyboardType="default"
        style={{
          minHeight: multiline ? 100 : 52,
          color: theme.text,
          fontSize: 17,
          borderRadius: metrics.radius,
          padding: 14,
          backgroundColor: theme.surface,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
      />
    </View>
  );
}
export function Note({ children }: React.PropsWithChildren) {
  const { theme } = useGuardian();
  return (
    <Text style={{ color: theme.textSecondary, fontSize: 14, lineHeight: 21, marginVertical: 12 }}>
      {children}
    </Text>
  );
}
export function Busy() {
  const { theme } = useGuardian();
  return (
    <ActivityIndicator
      accessibilityLabel="Carregando"
      color={theme.primary}
      style={{ padding: 16 }}
    />
  );
}
export const styles = StyleSheet.create({
  page: {
    padding: metrics.page,
    paddingBottom: 40,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: metrics.title,
    fontWeight: '700',
    letterSpacing: -0.8,
    marginBottom: 14,
    marginTop: 6,
  },
  button: {
    minHeight: metrics.touch,
    padding: 15,
    borderRadius: metrics.radius,
    justifyContent: 'center',
    marginVertical: 7,
  },
});
