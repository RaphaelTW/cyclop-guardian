import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert, Modal, Platform, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useGuardian } from './GuardianProvider';
import { AppUpdate, checkGitHubRelease } from '../services/githubUpdates';
import { updater } from '../updates/updater';
import { Button } from '../components/guardian/UI';

const Context = createContext<{ check(): Promise<void>; checking: boolean }>({
  check: async () => undefined,
  checking: false,
});

export function UpdateProvider({ children }: React.PropsWithChildren) {
  const { phase: vaultPhase, theme, lock } = useGuardian();
  const [release, setRelease] = useState<AppUpdate | null>(null);
  const [step, setStep] = useState<'available' | 'downloading' | 'downloaded'>('available');
  const [visible, setVisible] = useState(false);
  const [checking, setChecking] = useState(false);
  const checked = useRef(false);
  const busy = useRef(false);
  const installed = Constants.expoConfig?.version ?? '1.1.0';

  const check = useCallback(async (manual = true) => {
    if (Platform.OS !== 'android' || busy.current) return;
    busy.current = true;
    setChecking(true);
    try {
      const next = await checkGitHubRelease(installed);
      if (next) {
        setRelease(next);
        setStep('available');
        setVisible(true);
      } else if (manual) {
        Alert.alert('Atualizações', 'Não há versão mais recente com APK disponível.');
      }
    } catch {
      if (manual) Alert.alert('Atualizações', 'Não foi possível consultar o GitHub. Tente novamente mais tarde.');
    } finally {
      busy.current = false;
      setChecking(false);
    }
  }, [installed]);

  useEffect(() => {
    if (vaultPhase === 'UNLOCKED' && !checked.current) {
      checked.current = true;
      void check(false);
    }
  }, [vaultPhase, check]);

  const download = async () => {
    if (!release || !updater || busy.current) return;
    busy.current = true;
    lock();
    setStep('downloading');
    try {
      await updater.download(release.url, release.digest, release.version, release.size);
      setStep('downloaded');
    } catch {
      setVisible(false);
      Alert.alert('Atualização não disponível', 'O APK não passou pela verificação de tamanho, hash, pacote, versão ou assinatura. O cofre não foi alterado.');
    } finally {
      busy.current = false;
    }
  };

  const install = async () => {
    if (!updater) return;
    lock();
    try {
      const opened = await updater.install();
      if (opened) setVisible(false);
      else Alert.alert('Permitir atualização', 'Autorize a instalação por este aplicativo nas configurações do Android. Depois volte e toque em Instalar.');
    } catch {
      Alert.alert('Atualização', 'O APK não pôde ser aberto pelo instalador do Android.');
    }
  };

  return <Context.Provider value={{ check: () => check(true), checking }}>
    {children}
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => { if (step !== 'downloading') setVisible(false); }}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#000000CC' }}>
        <View style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 16, padding: 24, gap: 16 }}>
          <Text accessibilityRole="header" style={{ color: theme.text, fontSize: 24, fontWeight: '700' }}>Atualização {release?.version}</Text>
          <Text style={{ color: theme.secondaryText, fontSize: 16 }}>
            {step === 'downloading' ? 'Baixando e verificando o APK…' : step === 'downloaded' ? 'APK verificado. O Android solicitará a confirmação da instalação.' : 'Uma nova versão está disponível no GitHub.'}
          </Text>
          <Text style={{ color: theme.secondaryText }}>Faça um backup antes de atualizar. Não desinstale a versão atual.</Text>
          {step === 'available' && <Button title="Baixar atualização" onPress={() => void download()} />}
          {step === 'downloaded' && <Button title="Instalar atualização" onPress={() => void install()} />}
          <Button title={step === 'downloaded' ? 'Instalar depois' : 'Agora não'} secondary disabled={step === 'downloading'} onPress={() => setVisible(false)} />
        </View>
      </View>
    </Modal>
  </Context.Provider>;
}

export function useUpdates() { return useContext(Context); }
