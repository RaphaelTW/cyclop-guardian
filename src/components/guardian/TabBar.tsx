import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useGuardian } from '@/providers/GuardianProvider';
import { Icon, IconName } from './Icon';
import { ThinMaterial } from './Material';

export type TabName = 'vault' | 'backup' | 'settings';
const tabs: { name: TabName; title: string; icon: IconName; selectedIcon: IconName }[] = [
  { name: 'vault', title: 'Cofre', icon: 'key-outline', selectedIcon: 'key' },
  { name: 'backup', title: 'Backup', icon: 'archive-outline', selectedIcon: 'archive' },
  { name: 'settings', title: 'Ajustes', icon: 'settings-outline', selectedIcon: 'settings' },
];

export function GuardianTabBar({ active, onNavigate, bottomInset = 0 }:
  { active: string; onNavigate(name: TabName): void; bottomInset?: number }) {
  const { theme } = useGuardian();
  return <View style={{ backgroundColor: theme.background, paddingTop: 8, paddingHorizontal: 20,
    paddingBottom: Math.max(12, bottomInset) }}>
    <ThinMaterial accessibilityRole="tablist" style={{ flexDirection: 'row', borderRadius: 32, padding: 5,
      borderWidth: StyleSheet.hairlineWidth, borderColor: theme.border, backgroundColor: theme.surface,
      boxShadow: theme.dark ? '0 4px 18px rgba(0,0,0,0.25)' : '0 4px 18px rgba(0,0,0,0.06)' }}>
      {tabs.map(tab => {
        const selected = active === tab.name;
        const color = selected ? theme.primary : theme.secondaryText;
        return <Pressable key={tab.name} accessibilityRole="tab" accessibilityLabel={tab.title}
          accessibilityState={{ selected }} aria-selected={selected} onPress={() => onNavigate(tab.name)}
          style={({ pressed }) => ({ flex: 1, minHeight: 50, paddingVertical: 5, borderRadius: 27,
            alignItems: 'center', justifyContent: 'center', gap: 2, opacity: pressed ? 0.6 : 1,
            backgroundColor: selected ? theme.secondarySurface : 'transparent' })}>
          <Icon name={selected ? tab.selectedIcon : tab.icon} color={color} size={24} />
          <Text style={{ color, fontSize: 10, fontWeight: '600' }}>{tab.title}</Text>
        </Pressable>;
      })}
    </ThinMaterial>
  </View>;
}
