import { parseLegacyTxt } from '../src/services/importTxt';

describe('importação TXT', () => {
  it('preserva a senha, BOM e quebras CRLF', () => {
    const result = parseLegacyTxt('\uFEFFGitHub\r\nusuario\r\n  senhå 🔐  \r\n');
    expect(result.records).toHaveLength(1);
    expect(result.records[0].password).toBe('  senhå 🔐  ');
  });
  it('conta linhas incompletas e duplicidades sem revelar senhas na prévia', () => {
    const result = parseLegacyTxt('Sistema\nu\nsenha\n\nIncompleto\nu\n', [{ name: 'sistema', username: 'U' }]);
    expect(result.invalid).toBe(1);
    expect(result.duplicates).toBe(1);
    expect(JSON.stringify(result.names)).not.toContain('senha');
  });
  it('rejeita arquivo acima do limite', () => {
    expect(() => parseLegacyTxt('a'.repeat(2 * 1024 * 1024 + 1))).toThrow();
  });
});
