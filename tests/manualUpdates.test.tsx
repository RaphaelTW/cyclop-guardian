import React from 'react';
import * as ReactNative from 'react-native';
import { Alert, Platform, Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { UpdateProvider, useUpdates } from '../src/providers/UpdateProvider';
import { checkGitHubRelease } from '../src/services/githubUpdates';

jest.mock('../src/providers/GuardianProvider', () => ({ useGuardian: () => ({
  phase: 'UNLOCKED', theme: { surface: '#000000', text: '#FFFFFF' }, lock: jest.fn(),
}) }));
jest.mock('../src/services/githubUpdates', () => ({ checkGitHubRelease: jest.fn().mockResolvedValue(null) }));
jest.mock('../src/updates/updater', () => ({ updater: null }));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.1.0' } }));

function CheckButton() {
  const { check } = useUpdates();
  return <Text accessibilityRole="button" onPress={() => void check()}>Consultar manualmente</Text>;
}
afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); });

it('não consulta ao montar, desbloquear ou renderizar; só consulta após ação do usuário', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  // Native modal presentation belongs to device tests; this test exercises the provider's network trigger.
  jest.spyOn(ReactNative as { Modal: unknown }, 'Modal', 'get').mockReturnValue(() => null);
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await render(<UpdateProvider><CheckButton /></UpdateProvider>);
  await screen.rerender(<UpdateProvider><CheckButton /></UpdateProvider>);
  expect(checkGitHubRelease).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Consultar manualmente' }));
  expect(checkGitHubRelease).toHaveBeenCalledTimes(1);
  expect(checkGitHubRelease).toHaveBeenCalledWith('1.1.0');
});
