import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Platform, useColorScheme } from 'react-native';
import * as Crypto from 'expo-crypto';
import * as DocumentPicker from 'expo-document-picker';
import * as Notifications from 'expo-notifications';
import * as Haptics from 'expo-haptics';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import * as ScreenCapture from 'expo-screen-capture';
import { File, Paths } from 'expo-file-system';
import { router } from 'expo-router';
import { security, SecurityStatus } from '../../modules/guardian-security/src';
import { GuardianError, LIMITS, Summary } from '../domain/credential';
import { VaultRepository } from '../repositories/VaultRepository';
import { ImportPreview } from '../services/import/legacy';
import { defaults, loadSettings, saveSettings, Settings } from '../services/settings';
import { themes } from '../themes/tokens';
export type AuthState =
  'INITIALIZING' | 'LOCKED' | 'AUTHENTICATING' | 'UNLOCKED' | 'KEY_INVALIDATED' | 'ERROR';
export function friendlyError(error: unknown): string {
  if (error instanceof GuardianError) return error.message;
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
  if (code === 'AUTH_CANCELLED') return 'Autenticação cancelada. Seu cofre permanece protegido.';
  if (code === 'NO_DEVICE_LOCK')
    return 'Configure PIN, padrão ou senha nas configurações do celular.';
  if (code === 'KEY_INVALIDATED')
    return 'A chave está indisponível. A recuperação exige seu backup e a senha dele.';
  return 'Não foi possível concluir com segurança. Verifique o arquivo, a senha ou o armazenamento.';
}
function useGuardianState() {
  const [state, setState] = useState<AuthState>('INITIALIZING');
  const [status, setStatus] = useState<SecurityStatus | null>(null);
  const [settings, setSettings] = useState<Settings>(defaults);
  const [rows, setRows] = useState<Summary[]>([]);
  const [error, setError] = useState('');
  const [shield, setShield] = useState(false);
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null);
  const [backupEnvelope, setBackupEnvelope] = useState<string | null>(null);
  const token = useRef<string | null>(null),
    prefs = useRef(settings),
    pending = useRef<Promise<void> | null>(null);
  const activity = useRef(0),
    authRef = useRef(false),
    stateRef = useRef(state);
  // The token callback is stored by the constructor and runs only during repository operations.
  /* eslint-disable react-hooks/refs -- These closures are stored, not invoked, by the repository constructor. */
  const [repo] = useState(
    () =>
      new VaultRepository(
        security,
        () => {
          if (!token.current) throw new GuardianError('LOCKED');
          return token.current;
        },
        Crypto.randomUUID,
        async () => {
          if (!token.current) throw new GuardianError('LOCKED');
          authRef.current = true;
          try {
            await security.reauthenticate(token.current);
          } finally {
            authRef.current = false;
          }
        },
      ),
  );
  /* eslint-enable react-hooks/refs */
  const systemScheme = useColorScheme();
  const theme =
    themes[
      settings.theme === 'system' ? (systemScheme === 'dark' ? 'Dark' : 'Light') : settings.theme
    ];
  const clear = useCallback(() => {
    token.current = null;
    repo.clear();
    setRows([]);
    setImportPreview(null);
    setBackupEnvelope(null);
    setState((s) => (s === 'INITIALIZING' ? s : 'LOCKED'));
  }, [repo]);
  const lock = useCallback(() => {
    clear();
    security.lock();
  }, [clear]);
  const refresh = useCallback(async () => {
    const next = await repo.list();
    setRows(next);
  }, [repo]);
  const unlock = useCallback(async () => {
    if (pending.current) return pending.current;
    const run = (async () => {
      authRef.current = true;
      setError('');
      setState('AUTHENTICATING');
      try {
        const s = await security.status();
        setStatus(s);
        if (!s.secure)
          throw new GuardianError(
            'NO_DEVICE_LOCK',
            'Configure o bloqueio do celular para utilizar o cofre.',
          );
        token.current = await security.unlock(!s.exists);
        security.touch(token.current, prefs.current.inactivity);
        await refresh();
        setState('UNLOCKED');
        if (prefs.current.haptics)
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
            () => undefined,
          );
      } catch (e) {
        const code = e && typeof e === 'object' && 'code' in e ? String(e.code) : '';
        setError(friendlyError(e));
        // A successful key unlock followed by a corrupt file keeps the native session only for explicit recovery.
        setState(
          code === 'KEY_INVALIDATED'
            ? 'KEY_INVALIDATED'
            : code === 'AUTH_CANCELLED' || code === 'AUTH_FAILED' || code === 'NO_DEVICE_LOCK'
              ? 'LOCKED'
              : 'ERROR',
        );
      } finally {
        authRef.current = false;
        pending.current = null;
      }
    })();
    pending.current = run;
    return run;
  }, [refresh]);
  const touch = useCallback(() => {
    if (
      !token.current ||
      stateRef.current !== 'UNLOCKED' ||
      performance.now() - activity.current < 1000
    )
      return;
    activity.current = performance.now();
    try {
      security.touch(token.current, prefs.current.inactivity);
    } catch {
      lock();
    }
  }, [lock]);
  const reauthenticate = useCallback(async () => {
    if (!token.current) throw new GuardianError('LOCKED');
    authRef.current = true;
    try {
      await security.reauthenticate(token.current);
    } finally {
      authRef.current = false;
    }
  }, []);
  useEffect(() => {
    prefs.current = settings;
  }, [settings]);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    const sub = security.addListener('onLock', clear);
    const appSub = AppState.addEventListener('change', (next) => {
      setShield(next !== 'active');
      if (next === 'background' && !authRef.current) lock();
    });
    void Promise.all([loadSettings(), security.status()])
      .then(([p, s]) => {
        prefs.current = p;
        setSettings(p);
        setStatus(s);
        setState('LOCKED');
        // Only the first launch auto-prompts. Cancellation requires a deliberate retry.
        if (s.secure) void unlock();
      })
      .catch((e) => {
        setError(friendlyError(e));
        setState('ERROR');
      });
    // Remove encrypted exports left behind by a killed share sheet.
    try {
      for (const entry of Paths.cache.list())
        if (
          entry instanceof File &&
          entry.name.startsWith('guardian-export-') &&
          entry.name.endsWith('.cguardian')
        )
          entry.delete();
    } catch {
      /* OS may have already removed cache. */
    }
    return () => {
      sub.remove();
      appSub.remove();
      security.lock();
    };
  }, [clear, lock, unlock]);
  useEffect(() => {
    security.setCaptureProtection(settings.capture);
    if (Platform.OS === 'ios') {
      // Use the documented app-switcher overlay, without secure-text canvas tricks.
      void ScreenCapture.enableAppSwitcherProtectionAsync(1).catch(() => undefined);
    } else if (settings.capture)
      void ScreenCapture.preventScreenCaptureAsync('guardian').catch(() => undefined);
    else void ScreenCapture.allowScreenCaptureAsync('guardian').catch(() => undefined);
  }, [settings.capture]);
  const updateSettings = async (patch: Partial<Settings>) => {
    const next = { ...prefs.current, ...patch };
    saveSettings(next);
    prefs.current = next;
    setSettings(next);
    if (token.current) security.touch(token.current, next.inactivity);
  };
  const reminder = async (enabled: boolean) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (enabled) {
      const permission = await Notifications.requestPermissionsAsync();
      if (!permission.granted)
        throw new GuardianError(
          'NOTIFICATIONS_DENIED',
          'Permita lembretes nas configurações do celular.',
        );
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Ciclope Guardian',
          body: 'Reserve um momento para atualizar seu backup criptografado.',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 7 * 24 * 3600,
          repeats: true,
        },
      });
    }
    await updateSettings({ reminder: enabled });
  };
  const chooseFile = async (kind: 'txt' | 'backup') => {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: false,
      multiple: false,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset) return;
    try {
      const extension = asset.name.includes('.') ? asset.name.split('.').pop()?.toLowerCase() : '';
      if (kind === 'txt' && extension && extension !== 'txt')
        throw new GuardianError('EXTENSION', 'Escolha um TXT ou um texto sem extensão.');
      if (kind === 'backup' && extension !== 'cguardian')
        throw new GuardianError('EXTENSION', 'Escolha um arquivo .cguardian.');
      // A file picker may background the app. Releasing the key again is mandatory on return.
      if (!token.current) await unlock();
      if (!token.current) throw new GuardianError('LOCKED');
      const text = await security.readText(
        token.current,
        asset.uri,
        kind === 'txt' ? LIMITS.textBytes : LIMITS.vaultBytes * 2,
      );
      if (kind === 'txt') setImportPreview(await repo.stageText(text));
      else setBackupEnvelope(text);
      router.replace('/(tabs)/backup');
    } finally {
      await security.discardPickedFile(asset.uri);
    }
  };
  const stageBackup = async (password: string) => {
    if (!backupEnvelope) throw new GuardianError('NO_BACKUP');
    setImportPreview(await repo.stageBackup(backupEnvelope, password));
    setBackupEnvelope(null);
  };
  const cancelImport = useCallback(() => {
    repo.cancelImport();
    setImportPreview(null);
    setBackupEnvelope(null);
  }, [repo]);
  const exportBackup = async (password: string) => {
    await reauthenticate();
    if (!token.current) throw new GuardianError('LOCKED');
    let uri: string | undefined;
    try {
      uri = await security.exportBackup(token.current, password, new Date().toISOString());
      if (!(await Sharing.isAvailableAsync()))
        throw new GuardianError(
          'SHARING_UNAVAILABLE',
          'O compartilhamento não está disponível neste dispositivo.',
        );
      await Sharing.shareAsync(uri, {
        mimeType: 'application/octet-stream',
        UTI: 'public.data',
        dialogTitle: 'Salvar backup criptografado',
      });
      await updateSettings({ lastBackup: new Date().toISOString() });
    } finally {
      if (uri) {
        const exported = uri;
        const cleanup = () => {
          try {
            new File(exported).delete();
          } catch {
            /* encrypted cache cleanup retried at next launch */
          }
        };
        // Android's chooser can return before the selected app opens its granted URI.
        if (Platform.OS === 'android') setTimeout(cleanup, 60000);
        else cleanup();
      }
    }
  };
  const copy = async (text: string, password = true) => {
    if (password && prefs.current.copyAuth) await reauthenticate();
    if (!token.current) throw new GuardianError('LOCKED');
    if (!password) {
      await Clipboard.setStringAsync(text);
      return;
    }
    await security.copySensitive(token.current, text, prefs.current.clipboard);
  };
  const recover = async () => {
    authRef.current = true;
    try {
      token.current = await security.unlock(false);
      await security.recover(token.current);
      await refresh();
      setState('UNLOCKED');
    } finally {
      authRef.current = false;
    }
  };
  return {
    state,
    status,
    settings,
    theme,
    rows,
    repo,
    error,
    shield,
    lock,
    unlock,
    touch,
    refresh,
    reauthenticate,
    updateSettings,
    reminder,
    chooseFile,
    importPreview,
    backupEnvelope,
    stageBackup,
    cancelImport,
    exportBackup,
    copy,
    recover,
  };
}
type Context = ReturnType<typeof useGuardianState>;
const GuardianContext = createContext<Context | null>(null);
export function GuardianProvider({ children }: React.PropsWithChildren) {
  const state = useGuardianState();
  return <GuardianContext.Provider value={state}>{children}</GuardianContext.Provider>;
}
export function useGuardian() {
  const value = useContext(GuardianContext);
  if (!value) throw new Error('GuardianProvider ausente');
  return value;
}
