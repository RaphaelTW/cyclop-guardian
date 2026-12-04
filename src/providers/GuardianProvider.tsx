import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, useColorScheme } from 'react-native';
import { Credential } from '@/domain/credential';
import { lockVault, restoreVault, saveVault, unlockVault, vaultStatus } from '@/security/guardian';
import { ThemeChoice, themes, Tokens } from '@/themes/tokens';
import * as SecureStore from 'expo-secure-store';
import { defaultSecurityPreferences, readSecurityPreferences, SecurityPreferences } from '@/security/preferences';

type Phase = 'INITIALIZING' | 'LOCKED' | 'AUTHENTICATING' | 'UNLOCKED' | 'KEY_INVALIDATED' | 'ERROR';
interface GuardianContextValue {
  phase: Phase; reason: string; records: Credential[]; theme: Tokens; themeChoice: ThemeChoice;
  summaries: Pick<Credential, 'id' | 'name' | 'favorite' | 'createdAt' | 'updatedAt'>[];
  autoUnlockPending: boolean;
  security: SecurityPreferences; setSecurity(next: SecurityPreferences): Promise<void>;
  unlock(): Promise<void>; lock(): void; setTheme(choice: ThemeChoice): Promise<void>;
  replaceRecords(next: Credential[]): Promise<void>; restoreRecords(next: Credential[]): Promise<void>; poke(): void;
}
const Context = createContext<GuardianContextValue | null>(null);

export function GuardianProvider({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>('INITIALIZING');
  const [autoUnlockPending, setAutoUnlockPending] = useState(true);
  const [reason, setReason] = useState('');
  const [records, setRecords] = useState<Credential[]>([]);
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>('Dark Fantasy');
  const [security, setSecurityState] = useState<SecurityPreferences>(defaultSecurityPreferences);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionEpoch = useRef(0);
  const scheme = useColorScheme();
  const theme = themes[themeChoice === 'Sistema' ? (scheme === 'dark' ? 'Dark' : 'Light') : themeChoice];
  const summaries = useMemo(() => records.map(({ id, name, favorite, createdAt, updatedAt }) =>
    ({ id, name, favorite, createdAt, updatedAt })), [records]);

  const lock = useCallback(() => {
    sessionEpoch.current++;
    setAutoUnlockPending(false);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    lockVault();
    setRecords([]);
    setPhase('LOCKED');
  }, []);

  const poke = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(lock, security.idleSeconds * 1000);
  }, [lock, security.idleSeconds]);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync('guardian.theme');
        if (saved && (saved === 'Sistema' || saved in themes) && live) setThemeChoice(saved as ThemeChoice);
        const savedSecurity = await SecureStore.getItemAsync('guardian.security');
        if (live) setSecurityState(readSecurityPreferences(savedSecurity));
        const state = await vaultStatus();
        if (!live) return;
        if (state === 'key_invalidated') setPhase('KEY_INVALIDATED');
        else if (state === 'no_device_lock') { setReason('Configure um bloqueio de tela no dispositivo.'); setPhase('ERROR'); }
        else if (state === 'error') { setReason('Não foi possível verificar o cofre.'); setPhase('ERROR'); }
        else setPhase('LOCKED');
      } catch { if (live) { setReason('Falha ao inicializar a segurança.'); setPhase('ERROR'); } }
    })();
    return () => { live = false; lockVault(); };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background' && phase === 'UNLOCKED') lock();
    });
    return () => subscription.remove();
  }, [phase, lock]);

  const unlock = useCallback(async () => {
    const epoch = sessionEpoch.current;
    setAutoUnlockPending(false);
    setPhase('AUTHENTICATING');
    try {
      const loaded = await unlockVault();
      if (epoch !== sessionEpoch.current || AppState.currentState !== 'active') { lock(); return; }
      setRecords(loaded); setPhase('UNLOCKED'); setReason(''); poke();
    }
    catch (e) {
      const message = e instanceof Error ? e.message : 'Autenticação cancelada.';
      setRecords([]);
      setPhase(/cancelada|cancelled|canceled|AUTH_CANCELLED/i.test(message) ? 'LOCKED' : 'KEY_INVALIDATED');
      setReason(message);
    }
  }, [poke, lock]);

  const replaceRecords = useCallback(async (next: Credential[]) => {
    if (phase !== 'UNLOCKED') throw new Error('Cofre bloqueado.');
    const epoch = sessionEpoch.current;
    await saveVault(next);
    if (epoch !== sessionEpoch.current) throw new Error('Sessão expirada.');
    setRecords(next);
  }, [phase]);

  const restoreRecords = useCallback(async (next: Credential[]) => {
    if (phase !== 'KEY_INVALIDATED') throw new Error('Restauração indisponível.');
    const epoch = sessionEpoch.current;
    await restoreVault(next);
    if (epoch !== sessionEpoch.current || AppState.currentState !== 'active') { lock(); return; }
    setRecords(next);
    setReason('');
    setPhase('UNLOCKED');
    poke();
  }, [phase, poke, lock]);

  const setTheme = useCallback(async (choice: ThemeChoice) => {
    setThemeChoice(choice);
    await SecureStore.setItemAsync('guardian.theme', choice);
  }, []);

  const setSecurity = useCallback(async (next: SecurityPreferences) => {
    const validated = readSecurityPreferences(JSON.stringify(next));
    setSecurityState(validated);
    await SecureStore.setItemAsync('guardian.security', JSON.stringify(validated));
  }, []);

  const value = useMemo(() => ({ phase, reason, records, summaries, theme, themeChoice, security, autoUnlockPending,
    unlock, lock, replaceRecords, restoreRecords, setTheme, setSecurity, poke }), [phase, reason, records, theme, themeChoice, security,
      summaries, autoUnlockPending, unlock, lock, replaceRecords, restoreRecords, setTheme, setSecurity, poke]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useGuardian(): GuardianContextValue {
  const value = useContext(Context);
  if (!value) throw new Error('GuardianProvider ausente.');
  return value;
}
