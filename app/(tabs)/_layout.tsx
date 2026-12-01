import React from 'react';
import { Tabs } from 'expo-router';
import { Text, ColorValue } from 'react-native';
import { useGuardian } from '../../src/providers/GuardianProvider';
export default function TabsLayout() {
  const { theme } = useGuardian();
  const icon = (symbol: string, color: ColorValue | null) => (
    <Text
      importantForAccessibility="no"
      style={{ fontSize: 23, color: color ?? theme.textSecondary }}
    >
      {symbol}
    </Text>
  );
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: { backgroundColor: theme.surface, borderTopColor: theme.divider },
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <Tabs.Screen
        name="vault"
        options={{ title: 'Cofre', tabBarIcon: ({ color }) => icon('◈', color) }}
      />
      <Tabs.Screen
        name="backup"
        options={{ title: 'Backup', tabBarIcon: ({ color }) => icon('⇧', color) }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Ajustes', tabBarIcon: ({ color }) => icon('⚙', color) }}
      />
    </Tabs>
  );
}
