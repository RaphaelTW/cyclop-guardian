import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert, Modal, Platform, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { updater } from '../../modules/guardian-security/src/updater';
import { AppUpdate, checkGitHubRelease } from '../services/updates/github';
import { useGuardian } from './GuardianProvider';
import { Button, Note } from '../components/native/Controls';
const UpdateContext = createContext<{ check: () => Promise<void>; checking: boolean }>({
  check: async () => undefined,
  checking: false,
});
export function UpdateProvider({ children }: React.PropsWithChildren) {
  const { state, settings, theme, lock } = useGuardian();
  const [release, setRelease] = useState<AppUpdate | null>(null);
  const [phase, setPhase] = useState<'available' | 'downloading' | 'downloaded'>('available');
  const [visible, setVisible] = useState(false),
    [checking, setChecking] = useState(false);
  const automatic = useRef(false),
    busy = useRef(false);
  const installed = Constants.expoConfig?.version ?? '1.0.0';
  const check = useCallback(
    async (manual = true) => {
      if (Platform.OS !== 'android' || busy.current) return;
      busy.current = true;
      setChecking(true);
      try {
        const next = await checkGitHubRelease(installed);
        if (next) {
          setRelease(next);
          setPhase('available');
          setVisible(true);
        } else if (manual)
          Alert.alert('Atualizações', 'Você está na versão mais recente com APK disponível.');
      } catch {
        if (manual)
          Alert.alert(
            'Atualizações',
            'Não foi possível consultar o GitHub. O cofre continua disponível offline.',
          );
      } finally {
        busy.current = false;
        setChecking(false);
      }
    },
    [installed],
  );
  useEffect(() => {
    if (state === 'UNLOCKED' && settings.checkUpdates && !automatic.current) {
      automatic.current = true;
      void check(false);
    }
  }, [state, settings.checkUpdates, check]);
  const download = async () => {
    if (!release || !updater || busy.current) return;
    busy.current = true;
    lock();
    setPhase('downloading');
    try {
      await updater.download(release.url, release.digest, release.version, release.size);
      setPhase('downloaded');
    } catch {
      setVisible(false);
      Alert.alert(
        'Atualização não disponível',
        'O download falhou ou o APK não corresponde à versão, ao aplicativo ou à assinatura instalada. Nenhum dado do cofre foi alterado.',
      );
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
      else
        Alert.alert(
          'Permitir atualização',
          'Autorize a instalação por este aplicativo nas configurações do Android. Depois volte e toque em Instalar novamente.',
        );
    } catch {
      Alert.alert('Atualização', 'O APK não pôde ser instalado. Seus dados não foram modificados.');
    }
  };
  return (
    <UpdateContext.Provider value={{ check: () => check(true), checking }}>
      {children}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (phase !== 'downloading') setVisible(false);
        }}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            padding: 24,
            backgroundColor: theme.background,
          }}
        >
          <View style={{ backgroundColor: theme.surface, padding: 24, borderRadius: 20 }}>
            <Text
              accessibilityRole="header"
              style={{ color: theme.text, fontSize: 24, fontWeight: '700' }}
            >
              Atualização {release?.version}
            </Text>
            <Note>
              {phase === 'downloading'
                ? 'Baixando e verificando o APK. Aguarde…'
                : phase === 'downloaded'
                  ? 'APK verificado. O Android pedirá sua confirmação para atualizar.'
                  : 'Uma nova versão está disponível no GitHub. Deseja baixar?'}
            </Note>
            <Note>
              Faça um backup antes de atualizar. A instalação substitui o aplicativo mantendo o
              cofre; não desinstale a versão atual.
            </Note>
            {phase === 'available' && (
              <Button title="Baixar atualização" onPress={() => void download()} />
            )}
            {phase === 'downloaded' && (
              <Button title="Instalar atualização" onPress={() => void install()} />
            )}
            <Button
              title={phase === 'downloaded' ? 'Instalar depois' : 'Agora não'}
              disabled={phase === 'downloading'}
              onPress={() => setVisible(false)}
            />
          </View>
        </View>
      </Modal>
    </UpdateContext.Provider>
  );
}
export function useUpdates() {
  return useContext(UpdateContext);
}
