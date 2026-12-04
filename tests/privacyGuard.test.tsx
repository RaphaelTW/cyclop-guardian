import React from 'react';
import { AppState, AppStateStatus, Platform, Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { PrivacyGuard } from '../src/components/guardian/PrivacyGuard';
import { configureScreenPrivacy } from '../src/security/privacy';

jest.mock('../src/security/privacy', () => ({ configureScreenPrivacy: jest.fn() }));
const configure = jest.mocked(configureScreenPrivacy);
const listeners = new Map<string, (...args: [] | [AppStateStatus]) => void>();
const onError = jest.fn();
const content = (enabled = true) => <PrivacyGuard captureProtection={enabled} backgroundColor="#000000"
  onProtectionError={onError}><Text>Conteúdo privado fictício</Text></PrivacyGuard>;

beforeEach(() => {
  jest.clearAllMocks();
  listeners.clear();
  configure.mockResolvedValue();
  Object.defineProperty(AppState, 'currentState', { configurable: true, value: 'active' });
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(AppState, 'addEventListener').mockImplementation((event, listener) => {
    listeners.set(event, listener);
    return { remove: () => { listeners.delete(event); } };
  });
});
afterEach(() => jest.restoreAllMocks());

it('só monta a interface depois da confirmação da proteção nativa', async () => {
  let ready!: () => void;
  configure.mockReturnValue(new Promise<void>(resolve => { ready = resolve; }));
  await render(content());
  expect(screen.queryByText('Conteúdo privado fictício')).toBeNull();
  expect(screen.getByTestId('privacy-cover')).toBeTruthy();
  await act(async () => ready());
  expect(screen.getByText('Conteúdo privado fictício')).toBeTruthy();
  expect(screen.queryByTestId('privacy-cover')).toBeNull();
});

it('oculta conteúdo e acessibilidade em blur e volta em focus, sem desmontar para o prompt nativo', async () => {
  await render(content());
  await act(async () => listeners.get('blur')?.());
  expect(screen.getByTestId('privacy-cover')).toBeTruthy();
  expect(screen.getByTestId('private-content', { includeHiddenElements: true }).props.importantForAccessibility)
    .toBe('no-hide-descendants');
  expect(screen.queryByText('Conteúdo privado fictício')).toBeNull();
  await act(async () => listeners.get('focus')?.());
  expect(screen.getByText('Conteúdo privado fictício')).toBeTruthy();
  expect(onError).not.toHaveBeenCalled();
});

it('oculta em inactive/background mesmo com a opção de captura desativada', async () => {
  await render(content(false));
  expect(configure).toHaveBeenCalledWith(false);
  for (const state of ['inactive', 'background'] as const) {
    await act(async () => listeners.get('change')?.(state));
    expect(screen.queryByText('Conteúdo privado fictício')).toBeNull();
    expect(screen.getByTestId('privacy-cover')).toBeTruthy();
  }
  await act(async () => listeners.get('change')?.('active'));
  expect(screen.getByText('Conteúdo privado fictício')).toBeTruthy();
});

it('bloqueia e mantém a interface oculta quando a configuração nativa falha; permite tentar novamente', async () => {
  configure.mockRejectedValueOnce(new Error('falha nativa fictícia'));
  await render(content());
  expect(onError).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Conteúdo privado fictício')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
  expect(screen.getByText('Conteúdo privado fictício')).toBeTruthy();
});

it('reaplica a preferência sem liberar a tela enquanto a alteração está pendente', async () => {
  await render(content());
  let ready!: () => void;
  configure.mockReturnValueOnce(new Promise<void>(resolve => { ready = resolve; }));
  await screen.rerender(content(false));
  expect(screen.queryByText('Conteúdo privado fictício')).toBeNull();
  await act(async () => ready());
  expect(screen.getByText('Conteúdo privado fictício')).toBeTruthy();
  expect(configure).toHaveBeenLastCalledWith(false);
});

it('remove os observadores ao desmontar', async () => {
  await render(content());
  await screen.unmount();
  expect(listeners.size).toBe(0);
});
