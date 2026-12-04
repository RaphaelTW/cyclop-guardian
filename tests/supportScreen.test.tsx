import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import SupportScreen from '../src/app/settings/support';
import { copyDonationPixKey, openProjectRepository } from '../src/services/projectSupport';
import { AlertProvider } from '../src/providers/AlertProvider';

jest.mock('expo-blur', () => ({ BlurView: require('react-native').View, BlurTargetView: require('react-native').View }));

jest.mock('../src/components/guardian/Icon', () => ({ Icon: () => null }));
jest.mock('../src/providers/GuardianProvider', () => ({
  useGuardian: () => ({ theme: require('../src/themes/tokens').themes.Light, lock: jest.fn() }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 12 }) }));
jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));
jest.mock('expo-image', () => ({ Image: require('react-native').Image }));
jest.mock('../src/services/projectSupport', () => ({
  DONATION_PIX_KEY: 'c15b0dc5-808e-4b1b-aa90-6ff25ae1c0d9',
  copyDonationPixKey: jest.fn().mockResolvedValue(undefined),
  openProjectRepository: jest.fn().mockResolvedValue(undefined),
}));
afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); });

it('mostra a chave e o QR local sem copiar nem abrir o navegador automaticamente', async () => {
  await render(<AlertProvider><SupportScreen /></AlertProvider>);
  expect(screen.getByText('c15b0dc5-808e-4b1b-aa90-6ff25ae1c0d9')).toBeTruthy();
  expect(screen.getByLabelText('QR Code Pix para apoiar o Ciclope Guardian')).toBeTruthy();
  expect(copyDonationPixKey).not.toHaveBeenCalled();
  expect(openProjectRepository).not.toHaveBeenCalled();
});

it('copia apenas por ação do usuário e confirma somente quando a cópia termina', async () => {
  await render(<AlertProvider><SupportScreen /></AlertProvider>);
  await fireEvent.press(screen.getByRole('button', { name: 'Copiar chave Pix' }));
  expect(copyDonationPixKey).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('header', { name: 'Chave Pix copiada' })).toBeTruthy();
});

it('abre o repositório apenas após tocar no botão', async () => {
  await render(<AlertProvider><SupportScreen /></AlertProvider>);
  await fireEvent.press(screen.getByRole('button', { name: 'Ver repositório no GitHub' }));
  expect(openProjectRepository).toHaveBeenCalledTimes(1);
});
