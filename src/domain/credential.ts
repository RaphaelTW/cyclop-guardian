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

export function validateCredential(value: Credential): void {
  if (!value.id || value.id.length > 80 || !value.name.trim() || value.name.length > 200 ||
      !value.username.trim() || value.username.length > 320 || !value.password ||
      value.password.length > 4096 || (value.website?.length ?? 0) > 2048 ||
      (value.category?.length ?? 0) > 100 || (value.notes?.length ?? 0) > 10000 ||
      typeof value.favorite !== 'boolean' || !Number.isFinite(Date.parse(value.createdAt)) ||
      !Number.isFinite(Date.parse(value.updatedAt))) {
    throw new Error('Credencial inválida. Verifique os campos e seus limites.');
  }
}

export function validateVault(value: unknown): Credential[] {
  if (!Array.isArray(value) || value.length > 10000) throw new Error('Cofre inválido.');
  for (const item of value) validateCredential(item as Credential);
  const ids = new Set(value.map(item => item.id));
  if (ids.size !== value.length) throw new Error('IDs duplicados no cofre.');
  return value as Credential[];
}
