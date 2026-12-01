import React from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGuardian } from '../../src/providers/GuardianProvider';
import { useUpdates } from '../../src/providers/UpdateProvider';
import { Group, Note, Page, Row, showError, Toggle } from '../../src/components/native/Controls';
export default function Settings() {
  const g = useGuardian();
  const updates = useUpdates();
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: g.theme.background }}>
      <Page title="Ajustes">
        <Group title="Seu Guardian">
          <Row
            label="Aparência"
            detail={g.settings.theme === 'system' ? 'Seguir o dispositivo' : g.settings.theme}
            onPress={() => router.push('/settings/appearance')}
          />
          <Row label="Segurança" onPress={() => router.push('/settings/security')} />
          <Row label="Bloquear agora" onPress={g.lock} />
        </Group>
        <Group title="Dados">
          <Row label="Credenciais no cofre" detail={String(g.rows.length)} />
          <Row label="Importar TXT" onPress={() => void g.chooseFile('txt').catch(showError)} />
          <Row
            label="Importar backup"
            onPress={() => void g.chooseFile('backup').catch(showError)}
          />
          <Row label="Exportar backup" onPress={() => router.push('/(tabs)/backup')} />
          <Row
            danger
            label="Excluir todas as credenciais"
            onPress={() =>
              Alert.alert(
                'Excluir todos os registros?',
                'Esta ação é permanente no cofre atual e exige autenticação. Seus arquivos de backup não serão removidos.',
                [
                  { text: 'Cancelar', style: 'cancel' },
                  {
                    text: 'Excluir tudo',
                    style: 'destructive',
                    onPress: () => void g.repo.clearAll().then(g.refresh).catch(showError),
                  },
                ],
              )
            }
          />
        </Group>
        <Group title="Preferências">
          <Toggle
            label="Feedback tátil"
            value={g.settings.haptics}
            onChange={(v) => void g.updateSettings({ haptics: v }).catch(showError)}
          />
          <Toggle
            label="Lembrar backup semanalmente"
            detail="Notificação local, sem informações do cofre."
            value={g.settings.reminder}
            onChange={(v) => void g.reminder(v).catch(showError)}
          />
        </Group>
        <Group title="Sobre">
          <Row
            label="Verificar atualizações"
            detail={updates.checking ? 'Consultando GitHub…' : 'Baixar novas versões pelo GitHub'}
            onPress={() => void updates.check()}
          />
          <Toggle
            label="Verificar atualizações ao abrir"
            value={g.settings.checkUpdates}
            onChange={(value) => void g.updateSettings({ checkUpdates: value }).catch(showError)}
          />
          <Row
            label="Ciclope Guardian"
            detail="Versão 1.0.0"
            onPress={() => router.push('/settings/about')}
          />
          <Row label="Privacidade e segurança" onPress={() => router.push('/settings/about')} />
          <Row
            label="Licenças e Puppertino"
            onPress={() =>
              router.push({ pathname: '/settings/about', params: { section: 'licenses' } })
            }
          />
        </Group>
        <Note>Suas senhas. Seu controle. Sua privacidade.</Note>
      </Page>
    </SafeAreaView>
  );
}
