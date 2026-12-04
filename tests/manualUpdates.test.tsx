import React from 'react';
import { Platform, Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { UpdateProvider, useUpdates } from '../src/providers/UpdateProvider';
import { checkGitHubRelease } from '../src/services/githubUpdates';
import { AlertProvider } from '../src/providers/AlertProvider';
import { updater } from '../src/updates/updater';

let mockPhase = 'UNLOCKED';
const mockLock = jest.fn(() => { mockPhase = 'LOCKED'; });

jest.mock('expo-blur', () => ({ BlurView: require('react-native').View, BlurTargetView: require('react-native').View }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 12 }) }));

jest.mock('../src/providers/GuardianProvider', () => ({ useGuardian: () => ({
  phase: mockPhase, theme: require('../src/themes/tokens').themes.Light, lock: mockLock,
}) }));
jest.mock('../src/services/githubUpdates', () => ({ checkGitHubRelease: jest.fn().mockResolvedValue(null) }));
jest.mock('../src/updates/updater', () => ({ updater: { download: jest.fn(), install: jest.fn() } }));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.1.0' } }));

function CheckButton() {
  const { check } = useUpdates();
  return <Text accessibilityRole="button" onPress={() => void check()}>Consultar manualmente</Text>;
}
afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); });
beforeEach(() => {
  mockPhase = 'UNLOCKED';
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.mocked(checkGitHubRelease).mockResolvedValue(null);
});

function App() { return <AlertProvider><UpdateProvider><CheckButton /></UpdateProvider></AlertProvider>; }
const release = { version: '2.2.3', url: 'https://github.com/RaphaelTW/cyclop-guardian/releases/download/v2.2.3/ciclope-guardian-2.2.3.apk',
  digest: 'a'.repeat(64), size: 123456 };

it('não consulta ao montar, desbloquear ou renderizar; só consulta após ação do usuário', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  await render(<AlertProvider><UpdateProvider><CheckButton /></UpdateProvider></AlertProvider>);
  await screen.rerender(<AlertProvider><UpdateProvider><CheckButton /></UpdateProvider></AlertProvider>);
  expect(checkGitHubRelease).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Consultar manualmente' }));
  expect(checkGitHubRelease).toHaveBeenCalledTimes(1);
  expect(checkGitHubRelease).toHaveBeenCalledWith('1.1.0');
  expect(screen.getByText('Não há versão mais recente com APK disponível.')).toBeTruthy();
});

it('pede consentimento para baixar, bloqueia o cofre e só oferece instalar após a verificação', async () => {
  jest.mocked(checkGitHubRelease).mockResolvedValue(release);
  let finish: () => void = () => {};
  jest.mocked(updater!.download).mockReturnValue(new Promise<void>(resolve => { finish = resolve; }));
  jest.mocked(updater!.install).mockResolvedValue(true);
  await render(<App />);
  await fireEvent.press(screen.getByText('Consultar manualmente'));
  expect(screen.getByRole('header', { name: 'Atualização 2.2.3' })).toBeTruthy();
  expect(updater!.download).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Baixar atualização' }));
  expect(mockLock).toHaveBeenCalledTimes(1);
  expect(updater!.download).toHaveBeenCalledWith(release.url, release.digest, release.version, release.size);
  await screen.rerender(<App />);
  expect(screen.getByText('Verificando…')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Instalar atualização' })).toBeNull();
  expect(updater!.install).not.toHaveBeenCalled();
  await act(() => finish());
  await fireEvent.press(screen.getByRole('button', { name: 'Instalar atualização' }));
  expect(mockLock).toHaveBeenCalledTimes(2);
  expect(updater!.install).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('header', { name: 'Atualização 2.2.3' })).toBeNull();
});

it('recusa um APK reprovado e mantém o aviso disponível mesmo após bloquear o cofre', async () => {
  jest.mocked(checkGitHubRelease).mockResolvedValue(release);
  jest.mocked(updater!.download).mockRejectedValue(new Error('Integridade inválida'));
  await render(<App />);
  await fireEvent.press(screen.getByText('Consultar manualmente'));
  await fireEvent.press(screen.getByRole('button', { name: 'Baixar atualização' }));
  await screen.rerender(<App />);
  expect(mockLock).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('header', { name: 'Atualização não disponível' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Instalar atualização' })).toBeNull();
  expect(updater!.install).not.toHaveBeenCalled();
});

it('Agora não fecha a oferta sem baixar nem chamar o instalador', async () => {
  jest.mocked(checkGitHubRelease).mockResolvedValue(release);
  await render(<App />);
  await fireEvent.press(screen.getByText('Consultar manualmente'));
  await fireEvent.press(screen.getByRole('button', { name: 'Agora não' }));
  expect(screen.queryByRole('header', { name: 'Atualização 2.2.3' })).toBeNull();
  expect(updater!.download).not.toHaveBeenCalled();
  expect(updater!.install).not.toHaveBeenCalled();
});
