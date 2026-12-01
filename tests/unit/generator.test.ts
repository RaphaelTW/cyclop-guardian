import { randomBytes } from 'node:crypto';
import {
  defaultGenerator,
  estimatedStrength,
  generatePassword,
} from '../../src/security/generator';
describe('gerador CSPRNG', () => {
  it.each([8, 24, 128])('gera comprimento %i com todas as categorias', (length) => {
    const password = generatePassword({ ...defaultGenerator, length }, randomBytes);
    expect(password).toHaveLength(length);
    expect(password).toMatch(/[A-Z]/);
    expect(password).toMatch(/[a-z]/);
    expect(password).toMatch(/[2-9]/);
    expect(password).toMatch(/[^a-zA-Z0-9]/);
    expect(password).not.toMatch(/[Il1O0o|]/);
  });
  it.each([7, 129, NaN, 10.5])('rejeita comprimento inválido %j', (length) =>
    expect(() => generatePassword({ ...defaultGenerator, length }, randomBytes)).toThrow(),
  );
  it('rejeita seleção vazia', () =>
    expect(() =>
      generatePassword(
        { ...defaultGenerator, upper: false, lower: false, digits: false, symbols: false },
        randomBytes,
      ),
    ).toThrow());
  it('gera somente o conjunto escolhido', () =>
    expect(
      generatePassword(
        { ...defaultGenerator, upper: false, lower: false, symbols: false },
        randomBytes,
      ),
    ).toMatch(/^[2-9]{24}$/));
  it('rejeita bytes fora do múltiplo do alfabeto antes da redução', () => {
    let calls = 0;
    const password = generatePassword(
      { ...defaultGenerator, upper: false, lower: false, symbols: false, excludeAmbiguous: false },
      (n) => {
        calls++;
        return new Uint8Array(n).fill(calls === 1 ? 255 : 7);
      },
    );
    expect(calls).toBe(2);
    expect(password).toBe('7'.repeat(24));
  });
  it('produz senhas distintas e não usa Math.random', () => {
    const spy = jest.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('insecure RNG');
    });
    try {
      expect(
        new Set(Array.from({ length: 30 }, () => generatePassword(defaultGenerator, randomBytes)))
          .size,
      ).toBe(30);
    } finally {
      spy.mockRestore();
    }
  });
  it('estima força sem serviço externo', () =>
    expect(estimatedStrength(generatePassword(defaultGenerator, randomBytes))).toContain(
      'Muito forte',
    ));
});
