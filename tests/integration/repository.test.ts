import { randomUUID } from 'node:crypto';
import { VaultRepository } from '../../src/repositories/VaultRepository';
import type { SecurityNative } from '../../modules/guardian-security/src';
import { credential } from '../fixtures/credentials';
function harness() {
  let json = JSON.stringify({ version: 1, revision: 0, credentials: [] }),
    token = 'authorized';
  const native = {
    read: jest.fn(async (t: string) => {
      if (t !== token) throw new Error('LOCKED');
      return json;
    }),
    write: jest.fn(async (t: string, text: string, rev: number) => {
      if (t !== token || JSON.parse(json).revision !== rev) throw new Error('CONFLICT');
      json = text;
    }),
    reauthenticate: jest.fn(async () => undefined),
    decryptBackup: jest.fn(async () => json),
  };
  const repo = new VaultRepository(
    native as unknown as SecurityNative,
    () => {
      if (!token) throw new Error('LOCKED');
      return token;
    },
    randomUUID,
  );
  return {
    repo,
    native,
    lock: () => {
      token = '';
      repo.clear();
    },
    data: () => JSON.parse(json),
  };
}
describe('operações transacionais (adaptador de teste, sem provar biometria)', () => {
  it('atualizar por TXT preserva favorito, categoria e notas que o formato não representa', async () => {
    const { repo } = harness();
    const old = credential({ favorite: true, category: 'Fictícia', notes: 'Nota fictícia' });
    const id = await repo.save(old);
    await repo.stageText(old.name + '\n' + old.username + '\nNova fictícia');
    await repo.commitImport('update', false);
    const next = await repo.get(id);
    expect(next.password).toBe('Nova fictícia');
    expect(next.favorite).toBe(true);
    expect(next.category).toBe(old.category);
    expect(next.notes).toBe(old.notes);
  });
  it('cadastra, consulta e exclui', async () => {
    const { repo } = harness();
    const id = await repo.save(credential());
    expect(await repo.list()).toHaveLength(1);
    expect((await repo.get(id)).password).toBe(credential().password);
    await repo.remove(id);
    expect(await repo.list()).toEqual([]);
  });
  it('serializa gravações concorrentes sem perder registros', async () => {
    const { repo, data } = harness();
    await Promise.all([repo.save(credential()), repo.save(credential({ name: 'Outro' }))]);
    expect(data().credentials).toHaveLength(2);
    expect(data().revision).toBe(2);
  });
  it('preserva criação e atualiza a data de senha somente quando alterada', async () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-11-29'));
    try {
      const { repo } = harness(),
        id = await repo.save(credential());
      const original = await repo.get(id);
      jest.setSystemTime(new Date('2026-11-30'));
      await repo.save({ ...original, name: 'Editado' }, id);
      expect((await repo.get(id)).passwordUpdatedAt).toBe(original.passwordUpdatedAt);
      await repo.save({ ...original, password: 'outra fictícia' }, id);
      const next = await repo.get(id);
      expect(next.createdAt).toBe(original.createdAt);
      expect(next.passwordUpdatedAt).not.toBe(original.passwordUpdatedAt);
    } finally {
      jest.useRealTimers();
    }
  });
  it('não publica alteração quando o armazenamento falha', async () => {
    const { repo, native, data } = harness();
    native.write.mockRejectedValueOnce(new Error('disk full'));
    await expect(repo.save(credential())).rejects.toThrow();
    expect(data().credentials).toEqual([]);
    await repo.save(credential());
    expect(await repo.list()).toHaveLength(1);
  });
  it('invalida operações e a prévia ao bloquear', async () => {
    const h = harness();
    await h.repo.stageText('Site\nConta\nSenha');
    h.lock();
    await expect(h.repo.commitImport('skip', false)).rejects.toThrow();
    await expect(h.repo.list()).rejects.toThrow();
  });
  it('importa somente após confirmação e permite mescla', async () => {
    const { repo } = harness();
    const p = await repo.stageText('Site\nConta\n Senha 🌙 ');
    expect(p.names).toEqual(['Site']);
    expect(await repo.list()).toHaveLength(0);
    await repo.commitImport('skip', false);
    expect((await repo.get((await repo.list())[0]!.id)).password).toBe(' Senha 🌙 ');
  });
  it('substituição exige autenticação adicional', async () => {
    const { repo, native } = harness();
    await repo.save(credential());
    await repo.stageText('Site\nConta\nSenha');
    await repo.commitImport('both', true);
    expect(native.reauthenticate).toHaveBeenCalledTimes(1);
    expect(await repo.list()).toHaveLength(1);
  });
  it('backup inválido não altera o cofre', async () => {
    const { repo, native } = harness();
    native.decryptBackup.mockRejectedValue(new Error('bad tag'));
    await expect(repo.stageBackup('ciphertext', 'senha fictícia')).rejects.toThrow();
    expect(await repo.list()).toEqual([]);
  });
  it('cancelamento apaga a importação pendente', async () => {
    const { repo } = harness();
    await repo.stageText('Site\nConta\nSenha');
    repo.cancelImport();
    await expect(repo.commitImport('both', false)).rejects.toThrow();
  });
});
