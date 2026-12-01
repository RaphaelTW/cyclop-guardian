import type { Credential } from '../../src/domain/credential';
export const id = '11111111-1111-4111-8111-111111111111';
export const date = '2026-11-30T12:00:00.000Z';
export function credential(patch: Partial<Credential> = {}): Credential {
  return {
    id,
    name: 'Portal fictício',
    username: 'conta@example.invalid',
    password: ' Senha fictícia 🌙\t ',
    favorite: false,
    createdAt: date,
    updatedAt: date,
    passwordUpdatedAt: date,
    ...patch,
  };
}
