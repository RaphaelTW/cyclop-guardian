import React, { useEffect, useState } from 'react';
import { Animated, Keyboard, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useGuardian } from '@/providers/GuardianProvider';
import { Icon, IconName } from './Icon';
import { GlassMaterial } from './GlassMaterial';
import { useReducedMotion, useReducedTransparency } from './Material';
import { TAB_BAR_HEIGHT, useTabChrome } from './TabChrome';

export type TabName = 'vault' | 'backup' | 'settings';
const tabs: { name: TabName; title: string; icon: IconName }[] = [
  { name: 'vault', title: 'Cofre', icon: 'key-outline' },
  { name: 'backup', title: 'Backup', icon: 'archive-outline' },
  { name: 'settings', title: 'Ajustes', icon: 'settings-outline' },
];

export function GuardianTabBar({ active, onNavigate, bottomInset = 0 }:
  { active: string; onNavigate(name: TabName): void; bottomInset?: number }) {
  const { theme } = useGuardian();
  const chrome = useTabChrome();
  const reducedMotion = useReducedMotion();
  const reducedTransparency = useReducedTransparency();
  const [keyboardVisible, setKeyboardVisible] = useState(() => Keyboard.isVisible());
  useEffect(() => {
    const subscriptions = [Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true)),
      Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false))];
    return () => subscriptions.forEach(subscription => subscription.remove());
  }, []);
  const { width: windowWidth, fontScale } = useWindowDimensions();
  const width = Math.min(windowWidth - 32, fontScale > 1.3 ? 360 : 272);
  const height = TAB_BAR_HEIGHT + (fontScale > 1.3 ? 12 : 0);
  const cellWidth = (width - 20) / tabs.length;
  const index = Math.max(0, tabs.findIndex(tab => tab.name === active));
  const [position] = useState(() => new Animated.Value(index * cellWidth));
  useEffect(() => {
    const animation = Animated.timing(position, { toValue: index * cellWidth, duration: reducedMotion ? 0 : 220, useNativeDriver: true });
    animation.start(); return () => animation.stop();
  }, [index, cellWidth, position, reducedMotion]);
  if (keyboardVisible) return null;
  return <View pointerEvents="box-none" style={{ position: 'absolute', bottom: Math.max(12, bottomInset),
    left: 16, right: 16, alignItems: 'center' }}>
    <View style={{ width, height, borderRadius: height / 2,
      boxShadow: theme.dark ? '0 6px 24px rgba(0,0,0,0.4)' : '0 5px 22px rgba(0,0,0,0.18)' }}>
      <GlassMaterial accessibilityRole="tablist" accessibilityLabel="Seções do aplicativo"
        blurTarget={chrome?.targets[active]} style={{ flex: 1, borderRadius: height / 2, paddingHorizontal: 10, flexDirection: 'row' }}>
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 4, top: 4, height: height - 8,
          width: cellWidth + 12, borderRadius: (height - 8) / 2, transform: [{ translateX: position }],
          backgroundColor: reducedTransparency ? theme.secondarySurface : theme.dark ? 'rgba(255,255,255,0.085)' : 'rgba(0,0,0,0.075)' }} />
        {tabs.map(tab => {
          const selected = active === tab.name;
          const color = selected ? theme.primary : theme.text;
          return <Pressable key={tab.name} accessibilityRole="tab" accessibilityLabel={tab.title}
            accessibilityState={{ selected }} aria-selected={selected} onPress={() => onNavigate(tab.name)}
            style={({ pressed }) => ({ flex: 1, minWidth: 0, justifyContent: 'center', alignItems: 'center', gap: 3,
              paddingHorizontal: 4, opacity: pressed ? 0.5 : 1 })}>
            <Icon name={tab.icon} color={color} size={22} />
            <Text maxFontSizeMultiplier={2} style={{ color, fontSize: 10, lineHeight: 12, fontWeight: '600', letterSpacing: selected ? -0.1 : 0 }}>{tab.title}</Text>
          </Pressable>;
        })}
      </GlassMaterial>
    </View>
  </View>;
}
