import {
  Credential,
  CredentialInput,
  GuardianError,
  LIMITS,
  summary,
  validateInput,
  validateVault,
  Vault,
} from '../domain/credential';
import { DuplicatePolicy, merge, parseLegacy, preview } from '../services/import/legacy';
import type { SecurityNative } from '../../modules/guardian-security/src';
export class VaultRepository {
  private staged: CredentialInput[] = [];
  private stagedIsText = false;
  private chain: Promise<unknown> = Promise.resolve();
  private epoch = 0;
  constructor(
    private native: SecurityNative,
    private token: () => string,
    private uuid: () => string,
    private stepUp?: () => Promise<void>,
  ) {}
  private authenticate() {
    return this.stepUp ? this.stepUp() : this.native.reauthenticate(this.token());
  }
  clear() {
    this.epoch++;
    this.staged = [];
  }
  private async read(): Promise<Vault> {
    const epoch = this.epoch,
      token = this.token();
    const v: unknown = JSON.parse(await this.native.read(token));
    if (epoch !== this.epoch || token !== this.token()) throw new GuardianError('LOCKED');
    validateVault(v);
    return v;
  }
  async list() {
    return (await this.read()).credentials.map(summary);
  }
  async get(id: string): Promise<Credential> {
    const found = (await this.read()).credentials.find((c) => c.id === id);
    if (!found) throw new GuardianError('NOT_FOUND', 'Credencial não encontrada.');
    return found;
  }
  private transact(change: (vault: Vault) => void): Promise<void> {
    const started = this.epoch;
    const operation = this.chain
      .catch(() => undefined)
      .then(async () => {
        if (started !== this.epoch) throw new GuardianError('LOCKED');
        const v = await this.read(),
          expected = v.revision;
        change(v);
        v.revision++;
        validateVault(v);
        const data = JSON.stringify(v);
        if (new TextEncoder().encode(data).length > LIMITS.vaultBytes)
          throw new GuardianError('VAULT_TOO_LARGE');
        if (started !== this.epoch) throw new GuardianError('LOCKED');
        await this.native.write(this.token(), data, expected);
      });
    this.chain = operation;
    return operation;
  }
  async save(input: CredentialInput, id?: string) {
    validateInput(input);
    const now = new Date().toISOString();
    const nextId = id ?? this.uuid();
    await this.transact((v) => {
      const index = v.credentials.findIndex((c) => c.id === nextId),
        old = v.credentials[index];
      if (id && !old) throw new GuardianError('NOT_FOUND');
      const row: Credential = {
        ...input,
        id: nextId,
        createdAt: old?.createdAt ?? now,
        updatedAt: now,
        passwordUpdatedAt: old?.password === input.password ? old.passwordUpdatedAt : now,
      };
      if (index < 0) v.credentials.push(row);
      else v.credentials[index] = row;
    });
    return nextId;
  }
  async remove(id: string) {
    await this.transact((v) => {
      v.credentials = v.credentials.filter((c) => c.id !== id);
    });
  }
  async clearAll() {
    const epoch = this.epoch;
    await this.authenticate();
    if (epoch !== this.epoch) throw new GuardianError('LOCKED');
    await this.transact((v) => {
      v.credentials = [];
    });
  }
  async stageText(text: string) {
    const parsed = parseLegacy(text),
      existing = await this.read();
    this.staged = parsed.records;
    this.stagedIsText = true;
    return preview(this.staged, existing.credentials, parsed.invalid);
  }
  async stageBackup(text: string, password: string) {
    const epoch = this.epoch;
    const value: unknown = JSON.parse(
      await this.native.decryptBackup(this.token(), text, password),
    );
    validateVault(value);
    if (epoch !== this.epoch) throw new GuardianError('LOCKED');
    const existing = await this.read();
    this.staged = value.credentials;
    this.stagedIsText = false;
    return preview(this.staged, existing.credentials);
  }
  cancelImport() {
    this.staged = [];
  }
  async commitImport(policy: DuplicatePolicy, replace: boolean) {
    if (!this.staged.length)
      throw new GuardianError('NO_RECORDS', 'Nenhum registro válido para importar.');
    const epoch = this.epoch;
    if (replace) await this.authenticate();
    if (epoch !== this.epoch) throw new GuardianError('LOCKED');
    const pending = this.staged;
    const preserveMetadata = this.stagedIsText;
    await this.transact((v) => {
      v.credentials = merge(
        replace ? [] : v.credentials,
        pending,
        policy,
        this.uuid,
        new Date().toISOString(),
        preserveMetadata,
      );
    });
    this.staged = [];
  }
}
