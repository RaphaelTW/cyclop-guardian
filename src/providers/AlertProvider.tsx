import React, { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AppDialog, DialogButton, DialogHost } from '@/components/guardian/AppDialog';
import { useGuardian } from './GuardianProvider';

type ShowAlert = (title: string, message?: string, buttons?: readonly DialogButton[]) => void;
const publicNotices = {
  repositoryUnavailable: { title: 'Repositório', message: 'Não foi possível abrir o navegador.' },
} as const;
interface Request { id: number; owner: symbol; title: string; message?: string; buttons: readonly DialogButton[] }
interface Alerts {
  register(owner: symbol): () => void;
  show(owner: symbol, title: string, message?: string, buttons?: readonly DialogButton[]): void;
  notify(notice: keyof typeof publicNotices): void;
}
const Context = createContext<Alerts | null>(null);

export function AlertProvider({ children }: React.PropsWithChildren) {
  const owners = useRef(new Set<symbol>());
  const pending = useRef(new Map<number, symbol>());
  const sequence = useRef(0);
  const [queue, setQueue] = useState<Request[]>([]);
  const [publicOwner] = useState(() => Symbol('public notices'));
  const register = useCallback((owner: symbol) => {
    owners.current.add(owner);
    return () => {
      owners.current.delete(owner);
      for (const [id, requestOwner] of pending.current) { if (requestOwner === owner) pending.current.delete(id); }
      setQueue(previous => previous.filter(request => request.owner !== owner));
    };
  }, []);
  const show = useCallback<Alerts['show']>((owner, title, message, buttons = [{ text: 'OK' }]) => {
    // Late async results from a locked/unmounted private screen cannot resurrect its dialogs.
    if (!owners.current.has(owner)) return;
    const id = ++sequence.current;
    pending.current.set(id, owner);
    setQueue(previous => [...previous, { id, owner, title, message, buttons: buttons.length ? buttons : [{ text: 'OK' }] }]);
  }, []);
  useLayoutEffect(() => register(publicOwner), [publicOwner, register]);
  // Fixed public text only; a failed browser launch can report after its private screen unmounts.
  const notify = useCallback<Alerts['notify']>(notice => {
    const { title, message } = publicNotices[notice];
    show(publicOwner, title, message);
  }, [publicOwner, show]);
  const current = queue[0];
  const finish = (index?: number) => {
    if (!current || !owners.current.has(current.owner) || !pending.current.delete(current.id)) return;
    setQueue(previous => previous.filter(request => request.id !== current.id));
    // Callbacks run once, after removal. Cancel/back never invokes a destructive action.
    const button = index === undefined ? current.buttons.find(button => button.style === 'cancel') : current.buttons[index];
    button?.onPress?.();
  };
  const value = useMemo(() => ({ register, show, notify }), [register, show, notify]);
  return <Context.Provider value={value}><DialogHost dialog={current ?
    <AppDialog key={current.id} title={current.title} message={current.message} buttons={current.buttons}
      onPress={index => finish(index)} onDismiss={() => finish()} /> : undefined}>
    {children}
  </DialogHost></Context.Provider>;
}

// Requests belong to both the calling screen and its current session phase.
// Public update messages opt into the provider lifetime and contain no vault data.
export function useAlerts({ public: publicScope = false }: { public?: boolean } = {}) {
  const context = useContext(Context);
  const { phase } = useGuardian();
  const scope = publicScope ? 'public' : phase;
  const owner = useMemo(() => Symbol(scope), [scope]);
  if (!context) throw new Error('AlertProvider ausente.');
  const { register, show, notify } = context;
  useLayoutEffect(() => register(owner), [owner, register]);
  const alert = useCallback<ShowAlert>((title, message, buttons) => show(owner, title, message, buttons), [show, owner]);
  return useMemo(() => ({ alert, notify }), [alert, notify]);
}
