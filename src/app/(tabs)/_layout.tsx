import React from 'react';
import { Tabs } from 'expo-router';
import { GuardianTabBar } from '@/components/guardian/TabBar';
import { TabChromeProvider, TabScene } from '@/components/guardian/TabChrome';

export default function TabsLayout() {
  return <TabChromeProvider><Tabs screenOptions={{ headerShown: false, tabBarStyle: { position: 'absolute' }, tabBarHideOnKeyboard: true }}
    screenLayout={({ children, route }) => <TabScene name={route.name}>{children}</TabScene>}
    tabBar={({ state, emitter, navigateToTab, insets }) =>
    <GuardianTabBar active={state.routes[state.index]?.name} bottomInset={insets.bottom} onNavigate={name => {
      const route = state.routes.find(route => route.name === name);
      if (!route) return;
      const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (state.routes[state.index]?.name !== name && !event.defaultPrevented) navigateToTab(route.key);
    }} />}>
    <Tabs.Screen name="vault" options={{ title: 'Cofre' }} />
    <Tabs.Screen name="backup" options={{ title: 'Backup' }} />
    <Tabs.Screen name="settings" options={{ title: 'Ajustes' }} />
  </Tabs></TabChromeProvider>;
}
