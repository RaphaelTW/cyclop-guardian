import { useAlerts } from '@/providers/AlertProvider';
import React from 'react';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { Card, Label, Row, Screen, Section } from '@/components/guardian/UI';
import { PuppertinoPreview } from '@/components/guardian/PuppertinoPreview';
import { useGuardian } from '@/providers/GuardianProvider';
import { openProjectRepository } from '@/services/projectSupport';

export default function AboutScreen() {
  const alerts = useAlerts();
  const { lock } = useGuardian();
  return <Screen title="Sobre" onBack={() => router.back()}>
    <Card><Label>Ciclope Guardian · {Constants.expoConfig?.version ?? '2.2.4'}</Label>
      <Label muted>Gerenciador pessoal de senhas para uso offline.</Label></Card>
    <Section title="Projeto" flush>
      <Row title="Repositório no GitHub" icon="logo-github" iconColor="#24292F" onPress={() => {
        void openProjectRepository(lock).catch(() => alerts.notify('repositoryUnavailable'));
      }} />
      <Row title="Apoiar o projeto" icon="heart" iconColor="#FF2D55" last onPress={() => router.push('/settings/support')} />
    </Section>
    <Card><Label>Privacidade</Label><Label muted>O aplicativo não cria conta, não envia credenciais a servidores e não contém anúncios ou telemetria. O cofre funciona offline. A consulta de atualizações no GitHub e o download do APK acontecem somente quando você solicita. Os backups são gerados apenas quando você solicita e protegidos por uma frase-senha independente.</Label></Card>
    <Card><Label>Segurança</Label><Label muted>O cofre usa AES-256-GCM e uma chave vinculada ao Android Keystore ou Apple Keychain. A recuperação em outro dispositivo exige um backup .cguardian válido e a frase-senha correspondente.</Label></Card>
    <Card><Label>Licenças e créditos</Label><Label muted>Puppertino 2.0.0, de Edgar Pérez, licença MIT. CSS mobile e helpers JavaScript originais estão incluídos no projeto. Veja THIRD_PARTY_NOTICES.md.</Label></Card>
    <PuppertinoPreview />
  </Screen>;
}
