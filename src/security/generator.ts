import { GuardianError } from '../domain/credential';
export interface GeneratorOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}
export const defaultGenerator: GeneratorOptions = {
  length: 24,
  upper: true,
  lower: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: true,
};
export function generatePassword(
  options: GeneratorOptions,
  random: (n: number) => Uint8Array,
): string {
  if (!Number.isInteger(options.length) || options.length < 8 || options.length > 128)
    throw new GuardianError('INVALID_LENGTH');
  const sets = [
    options.upper ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '',
    options.lower ? 'abcdefghijklmnopqrstuvwxyz' : '',
    options.digits ? '0123456789' : '',
    options.symbols ? '!@#$%^&*()-_=+[]{};:,.?/~' : '',
  ]
    .map((s) => (options.excludeAmbiguous ? s.replace(/[Il1O0o|]/g, '') : s))
    .filter(Boolean);
  if (!sets.length) throw new GuardianError('NO_ALPHABET', 'Selecione pelo menos um conjunto.');
  let bytes: Uint8Array = new Uint8Array(0),
    cursor = 0;
  function uniform(n: number): number {
    const ceiling = 256 - (256 % n);
    for (;;) {
      if (cursor >= bytes.length) {
        bytes.fill(0);
        bytes = random(256);
        cursor = 0;
        if (bytes.length !== 256) throw new GuardianError('RNG_FAILED');
      }
      const b = bytes[cursor++]!;
      if (b < ceiling) return b % n;
    }
  }
  const alphabet = sets.join('');
  const chars = sets.map((s) => s[uniform(s.length)]!);
  while (chars.length < options.length) chars.push(alphabet[uniform(alphabet.length)]!);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = uniform(i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  bytes.fill(0);
  return chars.join('');
}
export function estimatedStrength(password: string): string {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^a-zA-Z\d]/.test(password)) pool += 32;
  const estimate = password.length * Math.log2(Math.max(pool, 1));
  return estimate >= 100
    ? 'Muito forte (estimativa)'
    : estimate >= 70
      ? 'Forte (estimativa)'
      : estimate >= 45
        ? 'Moderada (estimativa)'
        : 'Fraca (estimativa)';
}
