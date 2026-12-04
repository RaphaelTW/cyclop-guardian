import React, { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Keyboard } from 'react-native';
import { Field, FieldGroup, Screen, SegmentedControl, Toggle } from '../src/components/guardian/UI';
import { GuardianTabBar } from '../src/components/guardian/TabBar';

jest.mock('../src/components/guardian/Icon', () => ({ Icon: () => null }));
jest.mock('../src/providers/GuardianProvider', () => ({
  useGuardian: () => ({ theme: require('../src/themes/tokens').themes.Light }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 12 }) }));

it('o controle de captura expõe o estado e permite ativar/desativar pela área de toque', async () => {
  function Setting() {
    const [enabled, setEnabled] = useState(true);
    return <Toggle label="Proteção contra capturas" value={enabled} onValueChange={setEnabled} />;
  }
  await render(<Setting />);
  const toggle = () => screen.getByRole('switch', { name: 'Proteção contra capturas' });
  expect(toggle().props.accessibilityState.checked).toBe(true);
  await fireEvent.press(toggle());
  expect(toggle().props.accessibilityState.checked).toBe(false);
  await fireEvent.press(toggle());
  expect(toggle().props.accessibilityState.checked).toBe(true);
});

it('um controle desabilitado não altera preferências', async () => {
  const change = jest.fn();
  await render(<Toggle label="Preferência" value disabled onValueChange={change} />);
  await fireEvent.press(screen.getByRole('switch', { name: 'Preferência' }));
  expect(change).not.toHaveBeenCalled();
});

it('as abas preservam o estado selecionado e encaminham a navegação correta', async () => {
  const navigate = jest.fn();
  await render(<GuardianTabBar active="vault" onNavigate={navigate} />);
  expect(screen.getByRole('tab', { name: 'Cofre' }).props.accessibilityState.selected).toBe(true);
  await fireEvent.press(screen.getByRole('tab', { name: 'Ajustes' }));
  expect(navigate).toHaveBeenCalledWith('settings');
});

it('o seletor segmentado mantém o tipo do valor e a seleção acessível', async () => {
  const change = jest.fn();
  await render(<SegmentedControl value={30} options={[{ value: 15, label: '15s' }, { value: 30, label: '30s' }]}
    onChange={change} label="Inatividade" />);
  expect(screen.getByRole('tab', { name: '30s' }).props.accessibilityState.selected).toBe(true);
  await fireEvent.press(screen.getByRole('tab', { name: '15s' }));
  expect(change).toHaveBeenCalledWith(15);
});

it('a entrada de senha permanece nativa, protegida e sem normalizar o conteúdo', async () => {
  const change = jest.fn();
  await render(<Field label="Senha" secureTextEntry value="" onChangeText={change} autoCorrect={false} />);
  const input = screen.getByLabelText('Senha');
  expect(input.props.secureTextEntry).toBe(true);
  await fireEvent.changeText(input, '  conteúdo fictício  ');
  expect(change).toHaveBeenCalledWith('  conteúdo fictício  ');
});

it('o botão de voltar respeita o tratamento de alterações não salvas da tela', async () => {
  const back = jest.fn();
  await render(<Screen title="Nova senha" onBack={back} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Voltar' }));
  expect(back).toHaveBeenCalledTimes(1);
});

it('mantém o conteúdo exato em campos agrupados e só limpa após ação explícita', async () => {
  function Form() {
    const [username, setUsername] = useState('  usuário fictício  ');
    return <FieldGroup><Field label="Usuário" value={username} onChangeText={setUsername} /></FieldGroup>;
  }
  await render(<Form />);
  expect(screen.getByLabelText('Usuário').props.value).toBe('  usuário fictício  ');
  expect(screen.queryByRole('button', { name: 'Limpar Usuário' })).toBeNull();
  await fireEvent(screen.getByLabelText('Usuário'), 'focus', {});
  await fireEvent(screen.getByRole('button', { name: 'Limpar Usuário' }), 'pressIn', {});
  await fireEvent(screen.getByLabelText('Usuário'), 'blur', {});
  await fireEvent.press(screen.getByRole('button', { name: 'Limpar Usuário' }));
  expect(screen.getByLabelText('Usuário').props.value).toBe('');
});

it('não oferece limpar/exibir o conteúdo de um campo de senha protegido', async () => {
  await render(<FieldGroup><Field label="Senha" secureTextEntry value="  fixture  " onChangeText={jest.fn()} /></FieldGroup>);
  await fireEvent(screen.getByLabelText('Senha'), 'focus', {});
  expect(screen.getByLabelText('Senha').props.secureTextEntry).toBe(true);
  expect(screen.queryByRole('button', { name: 'Limpar Senha' })).toBeNull();
});

it('preserva callbacks de foco e não permite limpar um campo somente de leitura', async () => {
  const focus = jest.fn();
  const blur = jest.fn();
  await render(<Field label="Campo" value="fixture" onChangeText={jest.fn()} onFocus={focus} onBlur={blur} />);
  await fireEvent(screen.getByLabelText('Campo'), 'focus', {});
  expect(focus).toHaveBeenCalledTimes(1);
  await screen.rerender(<Field label="Campo" value="fixture" editable={false} onChangeText={jest.fn()} onFocus={focus} onBlur={blur} />);
  expect(screen.queryByRole('button', { name: 'Limpar Campo' })).toBeNull();
  await screen.rerender(<Field label="Campo" value="fixture" onChangeText={jest.fn()} onFocus={focus} onBlur={blur} />);
  await fireEvent(screen.getByLabelText('Campo'), 'blur', {});
  expect(blur).toHaveBeenCalledTimes(1);
});

it('oculta as abas durante a digitação e as restaura depois de fechar o teclado', async () => {
  const listeners: Record<string, () => void> = {};
  const listener = jest.spyOn(Keyboard, 'addListener').mockImplementation((name, callback) => {
    listeners[name] = () => { callback({ duration: 0, easing: 'keyboard', endCoordinates: { screenX: 0, screenY: 0, width: 390, height: 200 } }); };
    return { remove: jest.fn() };
  });
  try {
    await render(<GuardianTabBar active="vault" onNavigate={jest.fn()} />);
    expect(screen.getByRole('tab', { name: 'Cofre' })).toBeTruthy();
    await act(() => listeners.keyboardDidShow());
    expect(screen.queryByRole('tab', { name: 'Cofre' })).toBeNull();
    await act(() => listeners.keyboardDidHide());
    expect(screen.getByRole('tab', { name: 'Cofre' })).toBeTruthy();
  } finally { listener.mockRestore(); }
});
