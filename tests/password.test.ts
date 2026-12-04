jest.mock('expo-crypto', () => ({ getRandomBytes: (size: number) => require('node:crypto').randomBytes(size) }));
import { defaultPasswordOptions, generatePassword } from '../src/services/password';

it('gera 128 caracteres cobrindo as categorias selecionadas', () => {
  const value = generatePassword({ ...defaultPasswordOptions, length: 128 });
  expect(value).toHaveLength(128);
  expect(value).toMatch(/[A-Z]/);
  expect(value).toMatch(/[a-z]/);
  expect(value).toMatch(/[0-9]/);
  expect(value).toMatch(/[!@#$%^&*()\-_=+\[\]{}:,.?/]/);
});

it('rejeita opções inseguras', () => {
  expect(() => generatePassword({ ...defaultPasswordOptions, length: 7 })).toThrow();
  expect(() => generatePassword({ ...defaultPasswordOptions, upper: false, lower: false,
    digits: false, symbols: false })).toThrow();
});
