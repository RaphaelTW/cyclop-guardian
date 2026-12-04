import { requireNativeModule } from 'expo-modules-core';
import { Credential, validateVault } from '@/domain/credential';

type Status = 'empty' | 'ready' | 'no_device_lock' | 'key_invalidated' | 'error';
interface GuardianSecurityModule {
  status(): Promise<Status>;
  unlock(): Promise<string>;
  saveVault(json: string): Promise<void>;
  restoreVault(json: string): Promise<void>;
  authenticate(): Promise<void>;
  lock(): void;
}

const native = requireNativeModule<GuardianSecurityModule>('GuardianSecurity');
const MAX_VAULT_PLAINTEXT_BYTES = 3 * 1024 * 1024;

export async function vaultStatus(): Promise<Status> { return native.status(); }
export async function unlockVault(): Promise<Credential[]> {
  return validateVault(JSON.parse(await native.unlock()));
}
export async function saveVault(records: Credential[]): Promise<void> {
  validateVault(records);
  const json = JSON.stringify(records);
  if (new TextEncoder().encode(json).length > MAX_VAULT_PLAINTEXT_BYTES) throw new Error('Cofre acima do limite de 3 MiB.');
  await native.saveVault(json);
}
export async function restoreVault(records: Credential[]): Promise<void> {
  validateVault(records);
  const json = JSON.stringify(records);
  if (new TextEncoder().encode(json).length > MAX_VAULT_PLAINTEXT_BYTES) throw new Error('Cofre acima do limite de 3 MiB.');
  await native.restoreVault(json);
}
export async function stepUp(): Promise<void> { await native.authenticate(); }
export function lockVault(): void { native.lock(); }
