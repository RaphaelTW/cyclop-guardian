import React from 'react';
import { Alert, Text } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Label, Row, Screen } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
import { stepUp } from '@/security/guardian';
import { useUpdates } from '@/providers/UpdateProvider';

export default function SettingsScreen() {
  const { records, lock, theme, replaceRecords } = useGuardian();
  const { check, checking } = useUpdates();
  return <Screen title="Ajustes">
    <Card><Label muted>APARÊNCIA</Label>
      <Row title="Tema" onPress={() => router.push('/settings/appearance')} />
      <Row title="Segurança" onPress={() => router.push('/settings/security')} /></Card>
    <Card><Label muted>ATUALIZAÇÕES ANDROID</Label>
      <Button title={checking ? 'Verificando…' : 'Verificar nova versão'} disabled={checking} onPress={() => void check()} />
      <Label muted>O app consulta releases públicas do GitHub e só baixa o APK com sua autorização.</Label></Card>
    <Card><Label muted>DADOS</Label><Label>{records.length} credenciais no cofre</Label>
      <Row title="Importar TXT ou backup" onPress={() => router.push('/(tabs)/backup')} />
      <Row title="Exportar backup" onPress={() => router.push('/(tabs)/backup')} />
      <Button title="Excluir todas as credenciais" danger onPress={() => Alert.alert('Excluir tudo?',
        'Esta ação será permanente. Exporte um backup antes de continuar.', [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Ver backup', onPress: () => router.push('/(tabs)/backup') },
          { text: 'Excluir tudo', style: 'destructive', onPress: async () => {
            try { await stepUp(); await replaceRecords([]); Alert.alert('Cofre esvaziado'); }
            catch { Alert.alert('Erro', 'Nenhuma alteração foi salva.'); }
          } },
        ])} /></Card>
    <Card><Label muted>SOBRE</Label><Row title="Ciclope Guardian · 1.1.0" onPress={() => router.push('/settings/about')} />
      <Text style={{ color: theme.secondaryText }}>Suas senhas. Seu controle. Sua privacidade.</Text></Card>
    <Button title="Bloquear agora" onPress={lock} />
  </Screen>;
}
