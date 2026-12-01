import {
  Credential,
  CredentialInput,
  GuardianError,
  LIMITS,
  validateInput,
} from '../../domain/credential';
export interface ImportPreview {
  names: string[];
  valid: number;
  invalid: number;
  duplicates: number;
}
export type DuplicatePolicy = 'skip' | 'update' | 'both';
export function utf8Size(s: string): number {
  return new TextEncoder().encode(s).length;
}
export function parseLegacy(text: string): { records: CredentialInput[]; invalid: number } {
  if (utf8Size(text) > LIMITS.textBytes)
    throw new GuardianError('FILE_TOO_LARGE', 'O TXT deve ter até 2 MiB.');
  if (text.includes('\0') || /\r(?!\n)/.test(text))
    throw new GuardianError(
      'INVALID_ENCODING',
      'Utilize um arquivo UTF-8 válido, sem NUL ou CR isolado.',
    );
  const lines = text
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .split('\n');
  const records: CredentialInput[] = [];
  let i = 0,
    invalid = 0,
    blocks = 0;
  while (i < lines.length) {
    while (lines[i] === '') i++;
    if (i >= lines.length) break;
    if (++blocks > LIMITS.records) throw new GuardianError('TOO_MANY_RECORDS');
    const name = lines[i++],
      username = lines[i++],
      password = lines[i++];
    // A password made of spaces is valid. Only the separator is structurally empty.
    const item = {
      name: name ?? '',
      username: username ?? '',
      password: password ?? '',
      favorite: false,
    };
    let valid = true;
    try {
      validateInput(item);
    } catch {
      valid = false;
    }
    if (i < lines.length && lines[i] !== '') {
      valid = false;
      while (i < lines.length && lines[i] !== '') i++;
    }
    if (valid) records.push(item);
    else invalid++;
  }
  return { records, invalid };
}
function identity(c: Pick<CredentialInput, 'name' | 'username'>) {
  return JSON.stringify([
    c.name.trim().toLocaleLowerCase('pt-BR'),
    c.username.toLocaleLowerCase('pt-BR'),
  ]);
}
export function preview(
  records: CredentialInput[],
  existing: Credential[],
  invalid = 0,
): ImportPreview {
  const seen = new Set(existing.map(identity));
  let duplicates = 0;
  for (const r of records) {
    const key = identity(r);
    if (seen.has(key)) duplicates++;
    seen.add(key);
  }
  return { names: records.map((r) => r.name), valid: records.length, invalid, duplicates };
}
export function merge(
  existing: Credential[],
  records: CredentialInput[],
  policy: DuplicatePolicy,
  id: () => string,
  now: string,
  preserveMetadata = false,
): Credential[] {
  const result = existing.slice();
  for (const r of records) {
    validateInput(r);
    const index = result.findIndex((c) => identity(c) === identity(r));
    if (index >= 0 && policy === 'skip') continue;
    const old = result[index];
    if (old && policy === 'update')
      result[index] = {
        ...(preserveMetadata
          ? { ...old, name: r.name, username: r.username, password: r.password }
          : r),
        id: old.id,
        createdAt: old.createdAt,
        updatedAt: now,
        passwordUpdatedAt: old.password === r.password ? old.passwordUpdatedAt : now,
      };
    else {
      const source = r as Partial<Credential>;
      result.push({
        ...r,
        id: source.id && !result.some((c) => c.id === source.id) ? source.id : id(),
        createdAt: source.createdAt ?? now,
        updatedAt: source.updatedAt ?? now,
        passwordUpdatedAt: source.passwordUpdatedAt ?? now,
      });
    }
    if (result.length > LIMITS.records) throw new GuardianError('TOO_MANY_RECORDS');
  }
  return result;
}
