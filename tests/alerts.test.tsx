import React from 'react';
import { BackHandler, Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AlertProvider, useAlerts } from '../src/providers/AlertProvider';

let mockPhase = 'UNLOCKED';
jest.mock('../src/providers/GuardianProvider', () => ({ useGuardian: () => ({
  phase: mockPhase, theme: require('../src/themes/tokens').themes.Light,
}) }));
jest.mock('expo-blur', () => ({ BlurView: require('react-native').View, BlurTargetView: require('react-native').View }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 12 }) }));

const remove = jest.fn();
let lateResult: (() => void) | undefined;
function Actions({ publicScope = false }: { publicScope?: boolean }) {
  const alerts = useAlerts({ public: publicScope });
  return <>
    <Text accessibilityRole="button" onPress={() => alerts.alert('Excluir credencial?', 'Confirmação com dados fictícios.', [
      { text: 'Cancelar', style: 'cancel' }, { text: 'Excluir', style: 'destructive', onPress: remove },
    ])}>Pedir exclusão</Text>
    <Text accessibilityRole="button" onPress={() => {
      alerts.alert('Primeiro aviso'); alerts.alert('Segundo aviso');
    }}>Enfileirar</Text>
    <Text accessibilityRole="button" onPress={() => { lateResult = () => alerts.alert('Resultado atrasado'); }}>Iniciar operação</Text>
    <Text accessibilityRole="button" onPress={() => { lateResult = () => alerts.notify('repositoryUnavailable'); }}>Abrir navegador indisponível</Text>
  </>;
}
function App({ shown = true, publicScope = false }) {
  return <AlertProvider>{shown ? <Actions publicScope={publicScope} /> : null}</AlertProvider>;
}

beforeEach(() => { mockPhase = 'UNLOCKED'; remove.mockClear(); lateResult = undefined; });
afterEach(() => jest.restoreAllMocks());

it('exige confirmação explícita para excluir e bloqueia a interação com a tela abaixo', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByRole('button', { name: 'Pedir exclusão' }));
  expect(screen.queryByRole('button', { name: 'Pedir exclusão' })).toBeNull();
  expect(remove).not.toHaveBeenCalled();
  const button = screen.getByRole('button', { name: 'Excluir' });
  await act(() => { button.props.onClick({ nativeEvent: {} }); button.props.onClick({ nativeEvent: {} }); });
  await act(() => button.props.onClick({ nativeEvent: {} }));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Excluir credencial?')).toBeNull();
});

it('Cancelar e Voltar do Android fecham sem executar a exclusão', async () => {
  const handlers: Parameters<typeof BackHandler.addEventListener>[1][] = [];
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
    handlers.push(handler); return { remove: jest.fn() };
  });
  await render(<App />);
  await fireEvent.press(screen.getByText('Pedir exclusão'));
  await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));
  expect(remove).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Pedir exclusão'));
  await act(() => { expect(handlers.at(-1)?.({} as Parameters<typeof handlers[number]>[0])).toBe(true); });
  expect(screen.queryByText('Excluir credencial?')).toBeNull();
  expect(remove).not.toHaveBeenCalled();
});

it('apresenta os avisos na ordem de chegada', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByText('Enfileirar'));
  expect(screen.getByText('Primeiro aviso')).toBeTruthy();
  expect(screen.queryByText('Segundo aviso')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'OK' }));
  expect(screen.getByText('Segundo aviso')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'OK' }));
  expect(screen.queryByText('Segundo aviso')).toBeNull();
});

it('apaga uma confirmação privada ao bloquear e não a restaura ao desbloquear', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByText('Pedir exclusão'));
  const staleButton = screen.getByRole('button', { name: 'Excluir' });
  mockPhase = 'LOCKED';
  await screen.rerender(<App />);
  expect(screen.queryByText('Confirmação com dados fictícios.')).toBeNull();
  await act(() => staleButton.props.onClick({ nativeEvent: {} }));
  expect(remove).not.toHaveBeenCalled();
  mockPhase = 'UNLOCKED';
  await screen.rerender(<App />);
  expect(screen.queryByText('Excluir credencial?')).toBeNull();
});

it('descarta resultados assíncronos da sessão anterior mesmo após outro desbloqueio', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByText('Iniciar operação'));
  mockPhase = 'LOCKED';
  await screen.rerender(<App />);
  mockPhase = 'UNLOCKED';
  await screen.rerender(<App />);
  await act(() => lateResult?.());
  expect(screen.queryByText('Resultado atrasado')).toBeNull();
});

it('limpa os avisos da tela desmontada e rejeita seus callbacks atrasados', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByText('Iniciar operação'));
  await fireEvent.press(screen.getByText('Pedir exclusão'));
  await screen.rerender(<App shown={false} />);
  await act(() => lateResult?.());
  expect(screen.queryByText('Resultado atrasado')).toBeNull();
  expect(screen.queryByText('Excluir credencial?')).toBeNull();
  expect(remove).not.toHaveBeenCalled();
});

it('permite mensagens públicas de atualização durante o bloqueio intencional do download', async () => {
  await render(<App publicScope />);
  await fireEvent.press(screen.getByText('Iniciar operação'));
  mockPhase = 'LOCKED';
  await screen.rerender(<App publicScope />);
  await act(() => lateResult?.());
  expect(screen.getByText('Resultado atrasado')).toBeTruthy();
});

it('informa uma falha pública do navegador após o bloqueio desmontar a tela que abriu o link', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByText('Abrir navegador indisponível'));
  mockPhase = 'LOCKED';
  await screen.rerender(<App shown={false} />);
  await act(() => lateResult?.());
  expect(screen.getByRole('header', { name: 'Repositório' })).toBeTruthy();
  expect(screen.getByText('Não foi possível abrir o navegador.')).toBeTruthy();
  expect(remove).not.toHaveBeenCalled();
});
