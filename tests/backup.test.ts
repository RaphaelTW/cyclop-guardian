jest.mock('expo-crypto', () => ({ getRandomBytes: (size: number) => require('node:crypto').randomBytes(size) }));
import { exportBackup, importBackup } from '../src/services/backup';
import { Credential } from '../src/domain/credential';

const fixture: Credential = { id: 'test-1', name: 'Exemplo fictício', username: 'pessoa',
  password: '  sênha🔐  ', favorite: false, createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z' };

it('restaura backup e rejeita adulteração e senha errada', () => {
  const text = exportBackup([fixture], 'frase de teste exclusiva e longa');
  expect(text).not.toContain(fixture.password);
  expect(importBackup(text, 'frase de teste exclusiva e longa')).toEqual([fixture]);
  expect(() => importBackup(text, 'senha completamente errada')).toThrow();
  const tampered = JSON.parse(text);
  tampered.encryption.kdf.memoryKiB = 1;
  expect(() => importBackup(JSON.stringify(tampered), 'frase de teste exclusiva e longa')).toThrow();
  const ciphertextTampered = JSON.parse(text);
  ciphertextTampered.ciphertext = (ciphertextTampered.ciphertext[0] === 'A' ? 'B' : 'A') +
    ciphertextTampered.ciphertext.slice(1);
  expect(() => importBackup(JSON.stringify(ciphertextTampered), 'frase de teste exclusiva e longa')).toThrow();
});
