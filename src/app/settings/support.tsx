import { useAlerts } from '@/providers/AlertProvider';
import React, { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Button, Label, Screen, Section } from '@/components/guardian/UI';
import { Icon } from '@/components/guardian/Icon';
import { useGuardian } from '@/providers/GuardianProvider';
import { copyDonationPixKey, DONATION_PIX_KEY, openProjectRepository } from '@/services/projectSupport';

export default function SupportScreen() {
  const alerts = useAlerts();
  const { theme, lock } = useGuardian();
  const [copying, setCopying] = useState(false);
  const copy = async () => {
    setCopying(true);
    try {
      await copyDonationPixKey();
      alerts.alert('Chave Pix copiada', 'Cole a chave no aplicativo do seu banco e confira o destinatário antes de confirmar.');
    } catch { alerts.alert('Pix', 'Não foi possível copiar a chave. Tente novamente.'); }
    finally { setCopying(false); }
  };
  return <Screen title="Apoiar o projeto" onBack={() => router.back()}>
    <View style={{ alignItems: 'center', paddingVertical: 8, gap: 12 }}>
      <View style={{ width: 64, height: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FF2D55' }}>
        <Icon name="heart" color="#FFFFFF" size={34} />
      </View>
      <Text style={{ color: theme.text, fontSize: 22, lineHeight: 28, fontWeight: '600', textAlign: 'center' }}>Ajude o Ciclope Guardian a continuar</Text>
      <Text style={{ color: theme.secondaryText, fontSize: 15, lineHeight: 21, textAlign: 'center' }}>Se o aplicativo é útil para você, uma contribuição ajuda a manter o projeto. A doação é opcional.</Text>
    </View>
    <Section title="Doe com Pix" footer="Escaneie com outro dispositivo ou copie a chave para usar no aplicativo do seu banco.">
      <View style={{ alignItems: 'center', gap: 14 }}>
        <View style={{ width: '100%', maxWidth: 300, borderRadius: 16, overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
          <Image source={require('../../../assets/images/donation-pix.svg')} contentFit="contain"
            accessibilityLabel="QR Code Pix para apoiar o Ciclope Guardian" style={{ width: '100%', aspectRatio: 1 }} />
        </View>
        <Label muted>Chave Pix aleatória</Label>
        <Text selectable style={{ color: theme.text, fontSize: 14, lineHeight: 22, textAlign: 'center',
          fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>{DONATION_PIX_KEY}</Text>
      </View>
      <Button title={copying ? 'Copiando…' : 'Copiar chave Pix'} icon="copy-outline" disabled={copying} onPress={() => void copy()} />
    </Section>
    <Section title="Código aberto" footer="O link abre o repositório público no navegador e bloqueia o cofre antes de sair do aplicativo.">
      <Label>Você também pode apoiar com sugestões ou contribuições no GitHub.</Label>
      <Button title="Ver repositório no GitHub" icon="logo-github" secondary onPress={() => {
        void openProjectRepository(lock).catch(() => alerts.notify('repositoryUnavailable'));
      }} />
    </Section>
  </Screen>;
}
