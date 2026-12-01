import { validateBridge } from '../../src/security/bridge';
import { summary } from '../../src/domain/credential';
import { credential } from '../fixtures/credentials';
describe('ponte de ações restrita', () => {
  const rows = [summary(credential())];
  it('aceita somente ID listado na sessão', () =>
    expect(
      validateBridge(JSON.stringify({ action: 'open', id: rows[0]!.id }), rows, true)?.action,
    ).toBe('open'));
  it.each([
    { action: 'open', id: 'unknown' },
    { action: 'eval', code: 'bad' },
    { action: 'readVault' },
    { action: 'add', password: 'secret' },
    ['add'],
    null,
  ])('rejeita payload não permitido %j', (value) =>
    expect(validateBridge(JSON.stringify(value), rows, true)).toBeNull(),
  );
  it('rejeita todas as ações bloqueado', () =>
    expect(validateBridge('{"action":"add"}', rows, false)).toBeNull());
  it('limita tamanho', () => expect(validateBridge(' '.repeat(513), rows, true)).toBeNull());
  it('rejeita JSON inválido', () => expect(validateBridge('{', rows, true)).toBeNull());
});
