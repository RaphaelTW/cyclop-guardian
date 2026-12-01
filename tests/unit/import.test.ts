import { randomUUID } from 'node:crypto';
import { merge, parseLegacy, preview } from '../../src/services/import/legacy';
import { LIMITS } from '../../src/domain/credential';
import { credential, date } from '../fixtures/credentials';
describe('TXT legado', () => {
  it.each(['\n', '\r\n'])('preserva Unicode, tabulações e espaços com %j', (newline) => {
    const password = ' senha 🌙\t com espaços  ';
    const result = parseLegacy(
      [
        'Site fictício',
        'login@example.invalid',
        password,
        '',
        'Outro fictício',
        'login2',
        '!#$%',
      ].join(newline),
    );
    expect(result.invalid).toBe(0);
    expect(result.records).toHaveLength(2);
    expect(result.records[0]?.password).toBe(password);
  });
  it('aceita BOM e quebra de linha final', () =>
    expect(parseLegacy('\uFEFFSite\nLogin\nSenha\n').records[0]?.name).toBe('Site'));
  it('preserva senha só de espaços', () =>
    expect(parseLegacy('Site\nLogin\n   ').records[0]?.password).toBe('   '));
  it('rejeita registros incompletos', () => expect(parseLegacy('Site\nLogin').invalid).toBe(1));
  it('rejeita campo obrigatório vazio', () => expect(parseLegacy('Site\n\nSenha').invalid).toBe(1));
  it('rejeita quarta linha sem separador', () =>
    expect(parseLegacy('Site\nLogin\nSenha\nExtra').invalid).toBe(1));
  it('não altera registros válidos por um bloco inválido', () => {
    const r = parseLegacy('Site\nLogin\nSenha\n\nOutro\nUsuário');
    expect(r.records).toHaveLength(1);
    expect(r.invalid).toBe(1);
  });
  it('preserva U+FFFD quando ele realmente faz parte de um UTF-8 válido', () =>
    expect(parseLegacy('Site\nLogin\n\uFFFD').records[0]?.password).toBe('\uFFFD'));
  it.each(['Site\nLogin\n\0', 'Site\rLogin\rSenha'])('rejeita NUL e CR isolado', (text) =>
    expect(() => parseLegacy(text)).toThrow(),
  );
  it('limita tamanho antes de processar', () =>
    expect(() => parseLegacy('a'.repeat(LIMITS.textBytes + 1))).toThrow());
  it('limita quantidade de registros', () =>
    expect(() => parseLegacy('Site\nLogin\nSenha\n\n'.repeat(2001))).toThrow());
  it('limita campos', () =>
    expect(parseLegacy('x'.repeat(201) + '\nLogin\nSenha').invalid).toBe(1));
  it('prévia não inclui usuário ou senha', () => {
    const c = credential();
    const p = preview([c], [c]);
    expect(p.duplicates).toBe(1);
    expect(JSON.stringify(p)).not.toContain(c.password);
    expect(JSON.stringify(p)).not.toContain(c.username);
  });
  it.each(['skip', 'update', 'both'] as const)('trata duplicidade: %s', (policy) => {
    const old = credential(),
      incoming = { ...old, password: 'nova senha fictícia' };
    const result = merge([old], [incoming], policy, randomUUID, date);
    expect(result.length).toBe(policy === 'both' ? 2 : 1);
    expect(result[0]?.password).toBe(policy === 'update' ? incoming.password : old.password);
  });
  it('detecta duplicidades dentro do próprio arquivo', () => {
    const c = credential();
    expect(preview([c, c], []).duplicates).toBe(1);
  });
});
