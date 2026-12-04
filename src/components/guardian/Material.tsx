import React, { createContext, useContext, useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Platform, StyleSheet, View, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';
import { useGuardian } from '@/providers/GuardianProvider';

const ReducedTransparency = createContext(true);

export function MaterialProvider({ children }: React.PropsWithChildren) {
  const [preferences, setPreferences] = useState({ transparency: true, contrast: true });
  useEffect(() => {
    let live = true;
    const revisions = { transparency: 0, contrast: 0 };
    const change = (key: keyof typeof revisions, value: boolean) => {
      revisions[key]++;
      setPreferences(previous => ({ ...previous, [key]: value }));
    };
    const refresh = () => {
      const snapshot = { transparency: ++revisions.transparency, contrast: ++revisions.contrast };
      const contrast = Platform.OS === 'android' ? AccessibilityInfo.isHighTextContrastEnabled() : AccessibilityInfo.isDarkerSystemColorsEnabled();
      for (const [key, promise] of [['transparency', AccessibilityInfo.isReduceTransparencyEnabled()], ['contrast', contrast]] as const) {
        promise.then(value => { if (live && revisions[key] === snapshot[key]) {
          setPreferences(previous => ({ ...previous, [key]: value }));
        } }).catch(() => {});
      }
    };
    const subscriptions = [AccessibilityInfo.addEventListener('reduceTransparencyChanged', value => change('transparency', value)),
      AccessibilityInfo.addEventListener('highTextContrastChanged', value => change('contrast', value)),
      AppState.addEventListener('change', state => { if (state === 'active') refresh(); })];
    refresh();
    return () => { live = false; subscriptions.forEach(subscription => subscription.remove()); };
  }, []);
  return <ReducedTransparency.Provider value={preferences.transparency || preferences.contrast}>{children}</ReducedTransparency.Provider>;
}

// Puppertino Thin: light #F6F6F6 / 48%, dark black / 20%.
// Native blur intensity is not CSS pixels; use the platform's Thin material.
export function ThinMaterial({ children, style, blurTarget, ...props }: ViewProps & {
  blurTarget?: React.RefObject<React.ComponentRef<typeof View> | null>;
}) {
  const { theme } = useGuardian();
  const reduced = useContext(ReducedTransparency);
  const canBlur = !reduced && !!blurTarget && (Platform.OS !== 'android' || Number(Platform.Version) >= 31);
  return <View {...props} style={[{ overflow: 'hidden', backgroundColor: canBlur ? 'transparent' : theme.surface }, style]}>
    {canBlur ? <BlurView pointerEvents="none" accessible={false} importantForAccessibility="no"
      blurTarget={blurTarget} blurMethod="dimezisBlurViewSdk31Plus" intensity={65}
      tint={theme.dark ? 'systemThinMaterialDark' : 'systemThinMaterialLight'} style={StyleSheet.absoluteFill} /> : null}
    <View pointerEvents="none" accessible={false} importantForAccessibility="no"
      style={[StyleSheet.absoluteFill, { backgroundColor: reduced ? theme.surface :
        theme.dark ? 'rgba(0,0,0,0.20)' : 'rgba(246,246,246,0.48)' }]} />
    {children}
  </View>;
}
