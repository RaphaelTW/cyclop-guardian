import { useAlerts } from '@/providers/AlertProvider';
import React from 'react';
import { Image, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Button, Card, Row, Screen, Section } from '@/components/guardian/UI';
import { useGuardian } from '@/providers/GuardianProvider';
import { stepUp } from '@/security/guardian';
import { useUpdates } from '@/providers/UpdateProvider';
import { Icon } from '@/components/guardian/Icon';

export default function SettingsScreen() {
  const alerts = useAlerts();
  const { records, lock, theme, replaceRecords, themeChoice } = useGuardian();
  const { check, checking } = useUpdates();
  const appearanceName = themeChoice === 'Sistema' ? 'Automática' : themeChoice === 'Light' ? 'Clara' : themeChoice === 'Dark' ? 'Escura' : themeChoice;
  const erase = () => alerts.alert('Excluir tudo?', 'Esta ação será permanente. Exporte um backup antes de continuar.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Ver backup', onPress: () => router.push('/(tabs)/backup') },
    { text: 'Excluir tudo', style: 'destructive', onPress: async () => {
      try { await stepUp(); await replaceRecords([]); alerts.alert('Cofre esvaziado'); }
      catch { alerts.alert('Erro', 'Nenhuma alteração foi salva.'); }
    } },
  ]);
  return <Screen title="Ajustes">
    <Card><View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Image source={require('../../../assets/images/icon.png')} accessibilityLabel="Ciclope Guardian"
        style={{ width: 56, height: 56, borderRadius: 14 }} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ color: theme.text, fontSize: 20, fontWeight: '600', letterSpacing: -0.4 }}>Ciclope Guardian</Text>
        <Text style={{ color: theme.secondaryText, fontSize: 13 }}>{records.length} {records.length === 1 ? 'credencial protegida' : 'credenciais protegidas'}</Text>
      </View>
      <Icon name="shield-checkmark" color={theme.success} size={25} />
    </View></Card>
    <Section title="Preferências" flush>
      <Row title="Aparência" detail={appearanceName} icon="contrast-outline" iconColor={theme.dark ? "#6D7CFF" : "#6155F5"}
        onPress={() => router.push('/settings/appearance')} />
      <Row title="Segurança" icon="lock-closed" iconColor={theme.primary} last onPress={() => router.push('/settings/security')} />
    </Section>
    <Section title="Atualizações" flush footer="A consulta ao GitHub acontece somente quando você solicita.">
      <Row title={checking ? 'Verificando…' : 'Verificar nova versão'} detail={Constants.expoConfig?.version ?? '2.2.4'}
        icon="arrow-down-circle" iconColor={theme.success} last onPress={() => { if (!checking) void check(); }} />
    </Section>
    <Section title="Seus dados" flush footer="O cofre fica neste dispositivo. Exporte um backup para poder recuperá-lo.">
      <Row title="Importar credenciais" icon="arrow-down" iconColor={theme.primary} onPress={() => router.push('/(tabs)/backup')} />
      <Row title="Exportar backup" icon="arrow-up" iconColor={theme.warning} onPress={() => router.push('/(tabs)/backup')} />
      <Row title="Excluir todas as credenciais" icon="trash" iconColor={theme.danger} danger last onPress={erase} />
    </Section>
    <Section flush>
      <Row title="Apoiar o projeto" icon="heart" iconColor="#FF2D55" onPress={() => router.push('/settings/support')} />
      <Row title="Sobre o aplicativo" icon="information" iconColor="#8E8E93" last onPress={() => router.push('/settings/about')} />
    </Section>
    <Button title="Bloquear agora" icon="lock-closed-outline" secondary onPress={lock} />
  </Screen>;
}
