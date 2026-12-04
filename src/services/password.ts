import * as Crypto from 'expo-crypto';

export interface PasswordOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export const defaultPasswordOptions: PasswordOptions = {
  length: 24, upper: true, lower: true, digits: true, symbols: true,
  excludeAmbiguous: false,
};

function pick(chars: string): string {
  const limit = 256 - (256 % chars.length);
  let byte = 256;
  while (byte >= limit) byte = Crypto.getRandomBytes(1)[0];
  return chars[byte % chars.length];
}

export function generatePassword(options: PasswordOptions): string {
  if (!Number.isInteger(options.length) || options.length < 8 || options.length > 128) {
    throw new Error('O comprimento deve estar entre 8 e 128.');
  }
  const groups = [
    options.upper ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '',
    options.lower ? 'abcdefghijklmnopqrstuvwxyz' : '',
    options.digits ? '0123456789' : '',
    options.symbols ? '!@#$%^&*()-_=+[]{}:,.?/' : '',
  ].filter(Boolean).map(group => options.excludeAmbiguous ? group.replace(/[O0Il1|]/g, '') : group);
  if (!groups.length) throw new Error('Selecione uma categoria de caracteres.');
  const all = groups.join('');
  const result = groups.map(pick);
  while (result.length < options.length) result.push(pick(all));
  for (let i = result.length - 1; i > 0; i--) {
    const n = Crypto.getRandomBytes(4);
    const value = ((n[0] * 2 ** 24) + (n[1] << 16) + (n[2] << 8) + n[3]) >>> 0;
    const range = i + 1;
    const limit = 2 ** 32 - (2 ** 32 % range);
    if (value >= limit) { i++; continue; }
    const j = value % range;
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result.join('');
}

export function estimatedBits(options: PasswordOptions): number {
  const sizes = [options.upper && 26, options.lower && 26, options.digits && 10,
    options.symbols && 23].filter(Boolean) as number[];
  return Math.floor(options.length * Math.log2(sizes.reduce((a, b) => a + b, 0) || 1));
}
