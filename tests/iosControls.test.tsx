import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Field, Screen, SegmentedControl, Toggle } from '../src/components/guardian/UI';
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
