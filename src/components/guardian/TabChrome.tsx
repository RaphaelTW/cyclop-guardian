import React, { createContext, createRef, useContext, useState } from 'react';
import { View } from 'react-native';
import { BlurTargetView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_BAR_HEIGHT = 62;
type Target = React.RefObject<React.ComponentRef<typeof View> | null>;
const Context = createContext<{ targets: Record<string, Target>; bottomPadding: number } | null>(null);

export function TabChromeProvider({ children }: React.PropsWithChildren) {
  const insets = useSafeAreaInsets();
  const [targets] = useState(() => Object.fromEntries(['vault', 'backup', 'settings'].map(name =>
    [name, createRef<React.ComponentRef<typeof View>>()])));
  return <Context.Provider value={{ targets, bottomPadding: TAB_BAR_HEIGHT + Math.max(12, insets.bottom) + 36 }}>
    {children}
  </Context.Provider>;
}

// Each scene is a separate source. The bar is a sibling, so it never blurs itself.
export function TabScene({ name, children }: React.PropsWithChildren<{ name: string }>) {
  const chrome = useContext(Context);
  return <BlurTargetView ref={chrome?.targets[name]} collapsable={false} style={{ flex: 1 }}>{children}</BlurTargetView>;
}

export function useTabChrome() { return useContext(Context); }
