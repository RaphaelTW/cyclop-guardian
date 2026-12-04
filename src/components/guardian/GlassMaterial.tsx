import React from 'react';
import { Platform, StyleSheet, View, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useGuardian } from '@/providers/GuardianProvider';
import { useReducedTransparency } from './Material';

export function GlassMaterial({ children, style, blurTarget, ...props }: ViewProps & {
  blurTarget?: React.RefObject<React.ComponentRef<typeof View> | null>;
}) {
  const { theme } = useGuardian();
  const reduced = useReducedTransparency();
  const liquid = !reduced && Platform.OS === 'ios' && isGlassEffectAPIAvailable() && isLiquidGlassAvailable();
  const blur = !liquid && !reduced && !!blurTarget && (Platform.OS !== 'android' || Number(Platform.Version) >= 31);
  return <View {...props} style={[{ overflow: 'hidden', backgroundColor: liquid || blur ? 'transparent' : theme.surface }, style]}>
    {liquid ? <GlassView pointerEvents="none" accessible={false} colorScheme={theme.dark ? 'dark' : 'light'}
      glassEffectStyle="regular" style={StyleSheet.absoluteFill} /> : <>
      {blur ? <BlurView pointerEvents="none" accessible={false} blurTarget={blurTarget}
        blurMethod="dimezisBlurViewSdk31Plus" tint={theme.dark ? 'systemThinMaterialDark' : 'systemThinMaterialLight'}
        intensity={55} style={StyleSheet.absoluteFill} /> : null}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 100,
        backgroundColor: reduced ? theme.surface : theme.dark ? 'rgba(153,153,153,0.17)' : 'rgba(242,242,242,0.55)',
        borderWidth: StyleSheet.hairlineWidth, borderColor: theme.dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)',
        boxShadow: theme.dark ? 'inset 0 1px 1px rgba(255,255,255,0.32), inset 0 -1px 1px rgba(255,255,255,0.08)' :
          'inset 0 1px 1px rgba(255,255,255,0.95), inset 0 -1px 1px rgba(255,255,255,0.38)' }]} />
    </>}
    {children}
  </View>;
}
