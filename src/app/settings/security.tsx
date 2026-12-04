import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Label, Screen, Section, SegmentedControl, ToggleRow } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
import { SecurityPreferences } from '@/security/preferences';

export default function SecurityScreen() {
  const { lock, security, setSecurity } = useGuardian();
  const change = <K extends keyof SecurityPreferences>(key: K, value: SecurityPreferences[K]) =>
    setSecurity({ ...security, [key]: value });
  const choice = <K extends 'idleSeconds' | 'clipboardSeconds' | 'displaySeconds'>(
    key: K, title: string, values: readonly SecurityPreferences[K][]) =>
    <View style={{ gap: 10 }}><Label>{title}</Label>
      <SegmentedControl label={title} value={security[key]} onChange={value => { void change(key, value); }}
        options={values.map(value => ({ value, label: `${value}s` }))} />
    </View>;
  return <Screen title="Segurança" onBack={() => router.back()}>
    <Section title="Bloqueio automático" footer="O cofre também bloqueia ao entrar em segundo plano.">
      {choice('idleSeconds', 'Bloquear após inatividade', [15, 30, 60, 120, 300])}
    </Section>
    <Section title="Autenticação" flush>
      <ToggleRow title="Autenticar para mostrar senha" value={security.revealAuth}
        onValueChange={value => { void change('revealAuth', value); }} />
      <ToggleRow title="Autenticar para copiar senha" value={security.copyAuth} last
        onValueChange={value => { void change('copyAuth', value); }} />
    </Section>
    <Section title="Privacidade das senhas">
      {choice('displaySeconds', 'Ocultar senha após', [15, 30, 60])}
      {choice('clipboardSeconds', 'Limpar área de transferência após', [10, 15, 30, 60])}
    </Section>
    <Section title="Captura de tela" flush footer="No Android, bloqueia capturas e gravações. No iOS, oculta durante gravação detectada, sem garantir bloqueio de screenshots. A perda de foco sempre oculta o conteúdo.">
      <ToggleRow title="Proteção contra capturas" value={security.captureProtection} last
        onValueChange={value => { void change('captureProtection', value); }} />
    </Section>
    <Button title="Bloquear agora" icon="lock-closed-outline" secondary onPress={lock} />
  </Screen>;
}
