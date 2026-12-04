import React from 'react';
import { AccessibilityInfo, AppState, AppStateStatus, Platform, Text, View } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';
import { BlurView } from 'expo-blur';
import { MaterialProvider, ThinMaterial } from '../src/components/guardian/Material';

let mockDark = false;
jest.mock('../src/providers/GuardianProvider', () => ({ useGuardian: () => ({
  theme: require('../src/themes/tokens').themes[mockDark ? 'Dark' : 'Light'],
}) }));
jest.mock('expo-blur', () => ({ BlurView: jest.fn(props => require('react').createElement(
  require('react-native').View, { ...props, testID: 'native-blur' })),
}));

function Material() {
  const target = React.useRef<React.ComponentRef<typeof View>>(null);
  return <MaterialProvider><ThinMaterial testID="material" blurTarget={target}><Text>Conteúdo legível</Text></ThinMaterial></MaterialProvider>;
}
beforeEach(() => {
  mockDark = false;
  jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockResolvedValue(false);
  jest.spyOn(AccessibilityInfo, 'isDarkerSystemColorsEnabled').mockResolvedValue(false);
  jest.spyOn(AccessibilityInfo, 'isHighTextContrastEnabled').mockResolvedValue(false);
});
afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); });

it('adota o material Thin nativo e acompanha o tema claro/escuro', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  await render(<Material />);
  expect(screen.getByTestId('native-blur').props.tint).toBe('systemThinMaterialLight');
  mockDark = true;
  await screen.rerender(<Material />);
  expect(screen.getByTestId('native-blur').props.tint).toBe('systemThinMaterialDark');
});

it('remove o blur e mantém a superfície opaca quando Reduzir Transparência está ativo', async () => {
  jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockResolvedValue(true);
  await render(<Material />);
  expect(screen.queryByTestId('native-blur')).toBeNull();
  expect(screen.getByTestId('material')).toHaveStyle({ backgroundColor: '#FFFFFF' });
  expect(screen.getByText('Conteúdo legível')).toBeTruthy();
});

it('respeita contraste aumentado e não usa o blur lento no Android 11', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(Platform, 'Version', 'get').mockReturnValue(30);
  await render(<Material />);
  expect(screen.queryByTestId('native-blur')).toBeNull();
  jest.spyOn(Platform, 'Version', 'get').mockReturnValue(31);
  jest.spyOn(AccessibilityInfo, 'isHighTextContrastEnabled').mockResolvedValue(true);
  await screen.rerender(<Material key="contrast" />);
  expect(screen.queryByTestId('native-blur')).toBeNull();
  expect(BlurView).not.toHaveBeenCalled();
});

it('usa o método nativo para blur no Android 12', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(Platform, 'Version', 'get').mockReturnValue(31);
  await render(<Material />);
  expect(screen.getByTestId('native-blur').props.blurMethod).toBe('dimezisBlurViewSdk31Plus');
});

it('uma leitura atrasada não desfaz uma preferência de acessibilidade recém-alterada', async () => {
  let resolve: (value: boolean) => void = () => {};
  jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockReturnValue(new Promise<boolean>(done => { resolve = done; }));
  const listeners = new Map<string, (value: boolean) => void>();
  jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((name, callback) => {
    listeners.set(name, callback as (value: boolean) => void); return { remove: jest.fn() };
  });
  await render(<Material />);
  await act(() => listeners.get('reduceTransparencyChanged')?.(true));
  await act(() => resolve(false));
  expect(screen.queryByTestId('native-blur')).toBeNull();
});

it('consulta novamente a acessibilidade ao voltar dos ajustes do sistema', async () => {
  let resume: (state: AppStateStatus) => void = () => {};
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_name, callback) => {
    resume = callback; return { remove: jest.fn() };
  });
  await render(<Material />);
  expect(screen.getByTestId('native-blur')).toBeTruthy();
  jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockResolvedValue(true);
  await act(() => resume('active'));
  expect(screen.queryByTestId('native-blur')).toBeNull();
});
