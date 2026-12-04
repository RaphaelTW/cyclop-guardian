import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useGuardian } from '@/providers/GuardianProvider';

export default function TabsLayout() {
  const { theme } = useGuardian();
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: theme.primary,
    tabBarInactiveTintColor: theme.secondaryText, tabBarStyle: {
      backgroundColor: theme.surface, borderTopColor: theme.divider },
    tabBarLabelStyle: { fontSize: 12, fontWeight: '600' } }}>
    <Tabs.Screen name="vault" options={{ title: 'Cofre', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 23 }}>◉</Text> }} />
    <Tabs.Screen name="backup" options={{ title: 'Backup', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 23 }}>▣</Text> }} />
    <Tabs.Screen name="settings" options={{ title: 'Ajustes', tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 23 }}>⚙</Text> }} />
  </Tabs>;
}
