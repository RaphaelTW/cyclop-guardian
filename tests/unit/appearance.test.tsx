import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Appearance from '../../app/settings/appearance';
import { themes, themeNames } from '../../src/themes/tokens';
const mockUpdate = jest.fn(async () => undefined);
jest.mock('../../src/providers/GuardianProvider', () => ({
  useGuardian: () => ({
    settings: { theme: 'system' },
    theme: jest.requireActual('../../src/themes/tokens').themes.Light,
    updateSettings: mockUpdate,
    touch: jest.fn(),
  }),
}));
describe('acessibilidade e escolha de aparência', () => {
  it('expõe as nove opções e a seleção do sistema como botões acessíveis', async () => {
    const screen = await render(<Appearance />);
    for (const theme of themeNames) {
      await fireEvent.press(screen.getByRole('button', { name: theme }));
      expect(mockUpdate).toHaveBeenCalledWith({ theme });
    }
    expect(screen.getByRole('button', { name: 'Seguir tema do dispositivo' })).toBeTruthy();
    expect(themes.Dark.dark).toBe(true);
  });
});
