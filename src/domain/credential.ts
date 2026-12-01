export interface Credential {
  id: string;
  name: string;
  username: string;
  password: string;
  website?: string;
  category?: string;
  notes?: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  passwordUpdatedAt?: string;
}
export type CredentialInput = Omit<
  Credential,
  'id' | 'createdAt' | 'updatedAt' | 'passwordUpdatedAt'
>;
export type Summary = Pick<Credential, 'id' | 'name' | 'favorite' | 'createdAt' | 'updatedAt'>;
export interface Vault {
  version: 1;
  revision: number;
  credentials: Credential[];
}
export const LIMITS = {
  records: 2000,
  textBytes: 2 * 1024 * 1024,
  vaultBytes: 8 * 1024 * 1024,
  name: 200,
  username: 1024,
  password: 4096,
  website: 2048,
  category: 100,
  notes: 8192,
} as const;
export class GuardianError extends Error {
  constructor(
    public readonly code: string,
    message = 'Não foi possível concluir a operação com segurança.',
  ) {
    super(message);
  }
}
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validateInput(value: unknown): asserts value is CredentialInput {
  if (!value || typeof value !== 'object') throw new GuardianError('INVALID_RECORD');
  const r = value as Record<string, unknown>;
  for (const field of ['name', 'username', 'password'] as const) {
    if (typeof r[field] !== 'string' || r[field].length === 0 || r[field].length > LIMITS[field])
      throw new GuardianError(
        'INVALID_RECORD',
        'Preencha nome, usuário e senha dentro dos limites.',
      );
    if (field !== 'password' && !(r[field] as string).trim())
      throw new GuardianError('INVALID_RECORD');
  }
  for (const field of ['website', 'category', 'notes'] as const)
    if (
      r[field] !== undefined &&
      (typeof r[field] !== 'string' || (r[field] as string).length > LIMITS[field])
    )
      throw new GuardianError('INVALID_RECORD');
  if (typeof r.favorite !== 'boolean') throw new GuardianError('INVALID_RECORD');
}
export function validateVault(value: unknown): asserts value is Vault {
  const v = value as Vault | null;
  if (
    !v ||
    v.version !== 1 ||
    !Number.isSafeInteger(v.revision) ||
    v.revision < 0 ||
    v.revision > 2147483646 ||
    !Array.isArray(v.credentials) ||
    v.credentials.length > LIMITS.records
  )
    throw new GuardianError('INVALID_VAULT');
  const ids = new Set<string>();
  for (const c of v.credentials) {
    validateInput(c);
    if (!uuid.test(c.id) || ids.has(c.id)) throw new GuardianError('INVALID_RECORD');
    ids.add(c.id);
    for (const d of [c.createdAt, c.updatedAt, c.passwordUpdatedAt])
      if (d !== undefined && (typeof d !== 'string' || !Number.isFinite(Date.parse(d))))
        throw new GuardianError('INVALID_RECORD');
    if (!c.createdAt || !c.updatedAt) throw new GuardianError('INVALID_RECORD');
  }
}
export function summary(c: Credential): Summary {
  return {
    id: c.id,
    name: c.name,
    favorite: c.favorite,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}
export type Sort = 'alphabetical' | 'favorite' | 'created' | 'updated';
export function query(rows: Summary[], search: string, favorites: boolean, sort: Sort): Summary[] {
  const q = search.toLocaleLowerCase('pt-BR');
  return rows
    .filter((r) => (!favorites || r.favorite) && r.name.toLocaleLowerCase('pt-BR').includes(q))
    .sort((a, b) => {
      if (sort === 'created' || sort === 'updated')
        return sort === 'created'
          ? b.createdAt.localeCompare(a.createdAt)
          : b.updatedAt.localeCompare(a.updatedAt);
      if (sort === 'favorite' && a.favorite !== b.favorite)
        return Number(b.favorite) - Number(a.favorite);
      return a.name.localeCompare(b.name, 'pt-BR');
    });
}
