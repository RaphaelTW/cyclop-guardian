import React from 'react';
import { Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Label, Screen } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
import { SecurityPreferences } from '@/security/preferences';

export default function SecurityScreen() {
  const { theme, lock, security, setSecurity } = useGuardian();
  const change = <K extends keyof SecurityPreferences>(key: K, value: SecurityPreferences[K]) =>
    setSecurity({ ...security, [key]: value });
  const toggle = (key: 'revealAuth' | 'copyAuth' | 'captureProtection', title: string) =>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Label>{title}</Label><Switch value={security[key]} onValueChange={value => change(key, value)}
        trackColor={{ true: theme.primary }} />
    </View>;
  const choice = <K extends 'idleSeconds' | 'clipboardSeconds' | 'displaySeconds'>(
    key: K, title: string, values: SecurityPreferences[K][]) =>
    <View style={{ gap: 8 }}><Label>{title}</Label><View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
      {values.map(value => <Text key={value} accessibilityRole="button" onPress={() => change(key, value)}
        style={{ color: security[key] === value ? theme.onPrimary : theme.text,
          backgroundColor: security[key] === value ? theme.primary : theme.secondarySurface,
          borderRadius: 9, paddingHorizontal: 11, paddingVertical: 9 }}>
        {value}s</Text>)}
    </View></View>;
  return <Screen title="Segurança">
    <Card><Label>Bloqueio automático</Label>
      <Label muted>O cofre bloqueia ao entrar em segundo plano. Não há opção de desbloqueio permanente.</Label>
      {choice('idleSeconds', 'Inatividade', [15, 30, 60, 120, 300])}</Card>
    <Card><Label>Credenciais</Label>
      {toggle('revealAuth', 'Autenticar para mostrar senha')}
      {toggle('copyAuth', 'Autenticar para copiar senha')}
      {choice('displaySeconds', 'Exibição temporária', [15, 30, 60])}
      {choice('clipboardSeconds', 'Limpar área de transferência', [10, 15, 30, 60])}</Card>
    <Card><Label>Captura de tela</Label>{toggle('captureProtection', 'Ativar proteção')}
      <Label muted>No iOS, a proteção depende das APIs públicas disponíveis.</Label></Card>
    <Button title="Bloquear agora" onPress={lock} />
    <Button title="Voltar" secondary onPress={() => router.back()} />
  </Screen>;
}
