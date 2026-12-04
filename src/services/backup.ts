import { argon2id } from '@noble/hashes/argon2.js';
import { gcm } from '@noble/ciphers/aes.js';
import { utf8ToBytes } from '@noble/hashes/utils.js';
import { bytesToUtf8 } from '@noble/ciphers/utils.js';
import { base64 } from '@scure/base';
import * as Crypto from 'expo-crypto';
import { Credential, validateVault } from '@/domain/credential';

const FORMAT = 'CICLOPE_GUARDIAN_BACKUP';
const MEMORY = 65536;
const ITERATIONS = 3;
const PARALLELISM = 1;
const MAX_BACKUP_BYTES = 8 * 1024 * 1024;

interface Envelope {
  format: typeof FORMAT; version: 1; createdAt: string;
  encryption: { algorithm: 'AES-256-GCM'; kdf: {
    algorithm: 'Argon2id'; memoryKiB: number; iterations: number; parallelism: number; salt: string;
  }; nonce: string; tag: string }; ciphertext: string;
}

function aad(e: Envelope): Uint8Array {
  const k = e.encryption.kdf;
  return utf8ToBytes(JSON.stringify([e.format, e.version, e.createdAt,
    e.encryption.algorithm, k.algorithm, k.memoryKiB, k.iterations,
    k.parallelism, k.salt, e.encryption.nonce]));
}

function derive(password: string, salt: Uint8Array, memoryKiB: number, iterations: number,
  parallelism: number): Uint8Array {
  return argon2id(utf8ToBytes(password), salt, {
    m: memoryKiB, t: iterations, p: parallelism, dkLen: 32, maxmem: 256 * 1024 * 1024,
  });
}

export function exportBackup(records: Credential[], password: string): string {
  if (!password || password.length < 12 || password.length > 1024) {
    throw new Error('Use uma frase-senha de backup com pelo menos 12 caracteres.');
  }
  validateVault(records);
  const salt = Crypto.getRandomBytes(16);
  const nonce = Crypto.getRandomBytes(12);
  const e: Envelope = { format: FORMAT, version: 1, createdAt: new Date().toISOString(),
    encryption: { algorithm: 'AES-256-GCM', kdf: { algorithm: 'Argon2id',
      memoryKiB: MEMORY, iterations: ITERATIONS, parallelism: PARALLELISM,
      salt: base64.encode(salt) }, nonce: base64.encode(nonce), tag: '' }, ciphertext: '' };
  const plaintext = utf8ToBytes(JSON.stringify({ records }));
  if (plaintext.length > 4 * 1024 * 1024) { plaintext.fill(0); throw new Error('Cofre grande demais para o backup.'); }
  const key = derive(password, salt, MEMORY, ITERATIONS, PARALLELISM);
  try {
    const encrypted = gcm(key, nonce, aad(e)).encrypt(plaintext);
    e.ciphertext = base64.encode(encrypted.slice(0, -16));
    e.encryption.tag = base64.encode(encrypted.slice(-16));
    return JSON.stringify(e);
  } finally { key.fill(0); plaintext.fill(0); }
}

export function importBackup(text: string, password: string): Credential[] {
  if (utf8ToBytes(text).length > MAX_BACKUP_BYTES || !password) throw new Error('Backup inválido.');
  let e: Envelope;
  try { e = JSON.parse(text) as Envelope; } catch { throw new Error('Backup inválido.'); }
  const k = e?.encryption?.kdf;
  if (e?.format !== FORMAT || e.version !== 1 || e.encryption.algorithm !== 'AES-256-GCM' ||
      k?.algorithm !== 'Argon2id' || k.memoryKiB < MEMORY || k.memoryKiB > 131072 ||
      k.iterations < ITERATIONS || k.iterations > 6 || k.parallelism < 1 || k.parallelism > 4 ||
      !Number.isInteger(k.memoryKiB) || !Number.isInteger(k.iterations) ||
      !Number.isInteger(k.parallelism) || !Number.isFinite(Date.parse(e.createdAt))) {
    throw new Error('Formato ou parâmetros de backup inválidos.');
  }
  try {
    const salt = base64.decode(k.salt);
    const nonce = base64.decode(e.encryption.nonce);
    const tag = base64.decode(e.encryption.tag);
    const ciphertext = base64.decode(e.ciphertext);
    if (salt.length < 16 || salt.length > 32 || nonce.length !== 12 || tag.length !== 16 ||
        ciphertext.length > MAX_BACKUP_BYTES) throw new Error();
    const key = derive(password, salt, k.memoryKiB, k.iterations, k.parallelism);
    try {
      const full = new Uint8Array(ciphertext.length + tag.length);
      full.set(ciphertext); full.set(tag, ciphertext.length);
      const plaintext = gcm(key, nonce, aad(e)).decrypt(full);
      try { return validateVault(JSON.parse(bytesToUtf8(plaintext)).records); }
      finally { plaintext.fill(0); }
    } finally { key.fill(0); }
  } catch { throw new Error('Senha incorreta ou backup corrompido.'); }
}
