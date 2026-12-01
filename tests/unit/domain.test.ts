import { query, summary, validateInput, validateVault } from '../../src/domain/credential';
import { credential } from '../fixtures/credentials';
import { cssTokens, themeNames, themes } from '../../src/themes/tokens';
describe('modelo e consultas', () => {
  it('valida caracteres especiais e senha longa sem normalizar', () =>
    expect(() => validateInput(credential({ password: ' 🌙é\t '.repeat(300) }))).not.toThrow());
  it('rejeita senha ausente', () =>
    expect(() => validateInput(credential({ password: '' }))).toThrow());
  it('rejeita UUIDs repetidos', () =>
    expect(() =>
      validateVault({ version: 1, revision: 0, credentials: [credential(), credential()] }),
    ).toThrow());
  it('rejeita versão de formato desconhecida', () =>
    expect(() => validateVault({ version: 2, revision: 0, credentials: [] })).toThrow());
  it('rejeita datas inválidas', () =>
    expect(() =>
      validateVault({ version: 1, revision: 0, credentials: [credential({ createdAt: 'x' })] }),
    ).toThrow());
  it('listagem contém só campos permitidos', () =>
    expect(Object.keys(summary(credential())).sort()).toEqual([
      'createdAt',
      'favorite',
      'id',
      'name',
      'updatedAt',
    ]));
  const rows = [
    summary(credential({ name: 'Zeta', favorite: true, updatedAt: '2026-11-29T00:00:00Z' })),
    summary(credential({ name: 'Alpha' })),
  ];
  it('pesquisa exclusivamente por nome', () => {
    expect(query(rows, 'alpha', false, 'alphabetical')).toHaveLength(1);
    expect(query(rows, 'example', false, 'alphabetical')).toHaveLength(0);
  });
  it('filtra favoritos', () => expect(query(rows, '', true, 'alphabetical')[0]?.name).toBe('Zeta'));
  it('ordena alfabeticamente', () =>
    expect(query(rows, '', false, 'alphabetical')[0]?.name).toBe('Alpha'));
  it('ordena por favorito', () => expect(query(rows, '', false, 'favorite')[0]?.name).toBe('Zeta'));
  it('ordena por atualização', () =>
    expect(query(rows, '', false, 'updated')[0]?.name).toBe('Alpha'));
  it('inclui os nove temas e os tokens originais do Puppertino', () => {
    expect(themeNames).toHaveLength(9);
    for (const name of themeNames) {
      expect(themes[name].background).toMatch(/^#/);
      expect(cssTokens(themes[name])['--p-list-touch-bg']).toBe(themes[name].surface);
    }
  });
});
