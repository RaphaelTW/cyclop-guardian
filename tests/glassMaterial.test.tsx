import React, { useState } from 'react';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { GlassMaterial } from '../src/components/guardian/GlassMaterial';
import { MaterialProvider } from '../src/components/guardian/Material';
import { TabChromeProvider, TabScene } from '../src/components/guardian/TabChrome';
import { GuardianTabBar, TabName } from '../src/components/guardian/TabBar';

let mockGlassAvailable = false;
jest.mock('../src/providers/GuardianProvider', () => ({ useGuardian: () => ({
  theme: require('../src/themes/tokens').themes.Light,
}) }));
jest.mock('../src/components/guardian/Icon', () => ({ Icon: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 34 }) }));
jest.mock('expo-blur', () => ({
  BlurTargetView: require('react-native').View,
  BlurView: (props: Record<string, unknown>) => require('react').createElement(require('react-native').View, { ...props, testID: 'glass-blur' }),
}));
jest.mock('expo-glass-effect', () => ({
  isLiquidGlassAvailable: () => mockGlassAvailable, isGlassEffectAPIAvailable: () => mockGlassAvailable,
  GlassView: (props: Record<string, unknown>) => require('react').createElement(require('react-native').View, { ...props, testID: 'native-liquid-glass' }),
}));

function Material() {
  const target = React.useRef<React.ComponentRef<typeof View>>(null);
  return <MaterialProvider><GlassMaterial testID="glass" blurTarget={target}><Text>Ações</Text></GlassMaterial></MaterialProvider>;
}
beforeEach(() => {
  mockGlassAvailable = false;
  jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockResolvedValue(false);
  jest.spyOn(AccessibilityInfo, 'isDarkerSystemColorsEnabled').mockResolvedValue(false);
  jest.spyOn(AccessibilityInfo, 'isHighTextContrastEnabled').mockResolvedValue(false);
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
});
afterEach(() => jest.restoreAllMocks());

it('usa Liquid Glass público quando disponível no iOS, sem acrescentar outro blur', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  mockGlassAvailable = true;
  await render(<Material />);
  expect(screen.getByTestId('native-liquid-glass').props.colorScheme).toBe('light');
  expect(screen.queryByTestId('glass-blur')).toBeNull();
});

it('respeita Reduzir Transparência mesmo quando o dispositivo oferece Liquid Glass', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  mockGlassAvailable = true;
  jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockResolvedValue(true);
  await render(<Material />);
  expect(screen.queryByTestId('native-liquid-glass')).toBeNull();
  expect(screen.queryByTestId('glass-blur')).toBeNull();
  expect(screen.getByTestId('glass')).toHaveStyle({ backgroundColor: '#FFFFFF' });
});

it('mantém fundo opaco no Android 11 e usa blur nativo no Android 12', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(Platform, 'Version', 'get').mockReturnValue(30);
  await render(<Material />);
  expect(screen.queryByTestId('glass-blur')).toBeNull();
  jest.spyOn(Platform, 'Version', 'get').mockReturnValue(31);
  await screen.rerender(<Material />);
  expect(screen.getByTestId('glass-blur').props.blurMethod).toBe('dimezisBlurViewSdk31Plus');
});

it('troca a fonte do blur para a cena ativa e preserva seleção/navegação das três abas', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(Platform, 'Version', 'get').mockReturnValue(31);
  function Tabs() {
    const [active, setActive] = useState<TabName>('vault');
    return <TabChromeProvider><TabScene name={active}><Text>{active}</Text></TabScene>
      <GuardianTabBar active={active} onNavigate={setActive} bottomInset={34} />
    </TabChromeProvider>;
  }
  await render(<MaterialProvider><Tabs /></MaterialProvider>);
  const vaultSource = screen.getByTestId('glass-blur').props.blurTarget;
  await fireEvent.press(screen.getByRole('tab', { name: 'Backup' }));
  expect(screen.getByRole('tab', { name: 'Backup' }).props.accessibilityState.selected).toBe(true);
  expect(screen.getByRole('tab', { name: 'Cofre' }).props.accessibilityState.selected).toBe(false);
  expect(screen.getByTestId('glass-blur').props.blurTarget).not.toBe(vaultSource);
  await fireEvent.press(screen.getByRole('tab', { name: 'Cofre' }));
  expect(screen.getByTestId('glass-blur').props.blurTarget).toBe(vaultSource);
});
