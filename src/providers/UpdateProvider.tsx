import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { useGuardian } from './GuardianProvider';
import { AppUpdate, checkGitHubRelease } from '../services/githubUpdates';
import { updater } from '../updates/updater';
import { AppDialog, DialogButton, DialogHost } from '../components/guardian/AppDialog';
import { useAlerts } from './AlertProvider';

const Context = createContext<{ check(): Promise<void>; checking: boolean }>({
  check: async () => undefined,
  checking: false,
});

export function UpdateProvider({ children }: React.PropsWithChildren) {
  const { lock } = useGuardian();
  const alerts = useAlerts({ public: true });
  const [release, setRelease] = useState<AppUpdate | null>(null);
  const [step, setStep] = useState<'available' | 'downloading' | 'downloaded'>('available');
  const [visible, setVisible] = useState(false);
  const [checking, setChecking] = useState(false);
  const busy = useRef(false);
  const installed = Constants.expoConfig?.version ?? '2.2.3';

  const check = useCallback(async () => {
    if (Platform.OS !== 'android' || busy.current) return;
    busy.current = true;
    setChecking(true);
    try {
      const next = await checkGitHubRelease(installed);
      if (next) {
        setRelease(next);
        setStep('available');
        setVisible(true);
      } else {
        alerts.alert('Atualizações', 'Não há versão mais recente com APK disponível.');
      }
    } catch {
      alerts.alert('Atualizações', 'Não foi possível consultar o GitHub. Tente novamente mais tarde.');
    } finally {
      busy.current = false;
      setChecking(false);
    }
  }, [installed, alerts]);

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
      alerts.alert('Atualização não disponível', 'O APK não passou pela verificação de tamanho, hash, pacote, versão ou assinatura. O cofre não foi alterado.');
    } finally {
      busy.current = false;
    }
  };

  const install = async () => {
    if (!updater || busy.current) return;
    busy.current = true;
    setChecking(true);
    lock();
    try {
      const opened = await updater.install();
      if (opened) setVisible(false);
      else alerts.alert('Permitir atualização', 'Autorize a instalação por este aplicativo nas configurações do Android. Depois volte e toque em Instalar.');
    } catch {
      alerts.alert('Atualização', 'O APK não pôde ser aberto pelo instalador do Android.');
    } finally { busy.current = false; setChecking(false); }
  };

  const buttons: DialogButton[] = step === 'available' ? [
    { text: 'Baixar atualização', onPress: download }, { text: 'Agora não', style: 'cancel', onPress: () => setVisible(false) },
  ] : step === 'downloaded' ? [
    { text: 'Instalar atualização', onPress: install }, { text: 'Instalar depois', style: 'cancel', onPress: () => setVisible(false) },
  ] : [{ text: 'Verificando…' }];
  return <Context.Provider value={{ check, checking }}>
    <DialogHost dialog={visible ? <AppDialog title={`Atualização ${release?.version}`}
      message={(step === 'downloading' ? 'Baixando e verificando o APK…' : step === 'downloaded' ?
        'APK verificado. O Android solicitará a confirmação da instalação.' : 'Uma nova versão está disponível no GitHub.') +
        '\n\nFaça um backup antes de atualizar. Não desinstale a versão atual.'}
      buttons={buttons} busy={step === 'downloading' || checking}
      onPress={index => { void buttons[index]?.onPress?.(); }}
      onDismiss={() => { if (!busy.current) setVisible(false); }} /> : undefined}>{children}</DialogHost>
  </Context.Provider>;
}

export function useUpdates() { return useContext(Context); }
