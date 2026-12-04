import { Platform } from 'react-native';
import { requireNativeModule } from 'expo-modules-core';
import * as ScreenCapture from 'expo-screen-capture';
import { configureScreenPrivacy } from '../src/security/privacy';
import { readSecurityPreferences } from '../src/security/preferences';

jest.mock('expo-modules-core', () => ({ requireNativeModule: jest.fn() }));
jest.mock('expo-screen-capture', () => ({
  preventScreenCaptureAsync: jest.fn().mockResolvedValue(undefined),
  allowScreenCaptureAsync: jest.fn().mockResolvedValue(undefined),
}));
beforeEach(() => jest.clearAllMocks());
afterEach(() => jest.restoreAllMocks());

it('ativa a proteção por padrão e preserva a escolha explícita do usuário', () => {
  expect(readSecurityPreferences(null).captureProtection).toBe(true);
  expect(readSecurityPreferences('{"captureProtection":false}').captureProtection).toBe(false);
  expect(readSecurityPreferences('{"captureProtection":"false"}').captureProtection).toBe(true);
});

it('aciona o bloqueio nativo Android e só permite captura quando a opção é desativada', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  await configureScreenPrivacy(true);
  expect(ScreenCapture.preventScreenCaptureAsync).toHaveBeenCalledWith('guardian');
  expect(ScreenCapture.allowScreenCaptureAsync).not.toHaveBeenCalled();
  await configureScreenPrivacy(false);
  expect(ScreenCapture.allowScreenCaptureAsync).toHaveBeenCalledWith('guardian');
});

it('usa o módulo de APIs públicas no iOS, sem acionar o canvas seguro da dependência', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  const protect = jest.fn().mockResolvedValue(undefined);
  jest.mocked(requireNativeModule).mockReturnValue({ protect });
  await configureScreenPrivacy(true);
  await configureScreenPrivacy(false);
  expect(protect.mock.calls).toEqual([[true], [false]]);
  expect(ScreenCapture.preventScreenCaptureAsync).not.toHaveBeenCalled();
  expect(ScreenCapture.allowScreenCaptureAsync).not.toHaveBeenCalled();
});

it('propaga erro de proteção em vez de liberar a interface silenciosamente', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.mocked(ScreenCapture.preventScreenCaptureAsync).mockRejectedValueOnce(new Error('falha fictícia'));
  await expect(configureScreenPrivacy(true)).rejects.toThrow('falha fictícia');
});

it('serializa alterações concorrentes e permite repetir uma configuração após falha', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  let ready!: () => void;
  jest.mocked(ScreenCapture.preventScreenCaptureAsync).mockReturnValueOnce(new Promise<void>(resolve => { ready = resolve; }));
  const activating = configureScreenPrivacy(true);
  const deactivating = configureScreenPrivacy(false);
  await Promise.resolve();
  await Promise.resolve();
  expect(ScreenCapture.preventScreenCaptureAsync).toHaveBeenCalledTimes(1);
  expect(ScreenCapture.allowScreenCaptureAsync).not.toHaveBeenCalled();
  ready();
  await Promise.all([activating, deactivating]);
  expect(ScreenCapture.allowScreenCaptureAsync).toHaveBeenCalledTimes(1);
  jest.mocked(ScreenCapture.preventScreenCaptureAsync).mockRejectedValueOnce(new Error('falha recuperável'));
  await expect(configureScreenPrivacy(true)).rejects.toThrow('falha recuperável');
  await expect(configureScreenPrivacy(true)).resolves.toBeUndefined();
});
