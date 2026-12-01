import { act, renderHook, waitFor } from '@testing-library/react-native';
import { GuardianProvider, useGuardian } from '../../src/providers/GuardianProvider';
import { security } from '../../modules/guardian-security/src';
import { credential } from '../fixtures/credentials';
jest.mock('expo-router', () => ({ router: { replace: jest.fn() } }));
jest.mock('../../src/services/settings', () => {
  const actual = jest.requireActual('../../src/services/settings');
  return { ...actual, loadSettings: jest.fn(async () => actual.defaults), saveSettings: jest.fn() };
});
jest.mock('../../modules/guardian-security/src', () => ({
  security: {
    status: jest.fn(),
    unlock: jest.fn(),
    read: jest.fn(),
    lock: jest.fn(),
    touch: jest.fn(),
    addListener: jest.fn(),
    setCaptureProtection: jest.fn(),
  },
}));
const native = jest.mocked(security);
let onLock: () => void;
beforeEach(() => {
  jest.clearAllMocks();
  native.status.mockResolvedValue({
    exists: true,
    secure: true,
    protection: 'Test adapter only',
    interrupted: false,
  });
  native.unlock.mockResolvedValue('test-session-capability');
  native.read.mockResolvedValue(JSON.stringify({ version: 1, revision: 0, credentials: [] }));
  native.addListener.mockImplementation((_event, listener) => {
    onLock = listener;
    return { remove: jest.fn() };
  });
});
describe('máquina de estados visual (não certifica autenticação nativa)', () => {
  it('abre somente após liberar a chave e ler o cofre', async () => {
    const { result } = await renderHook(() => useGuardian(), { wrapper: GuardianProvider });
    await waitFor(() => expect(result.current.state).toBe('UNLOCKED'));
    expect(native.unlock).toHaveBeenCalledWith(false);
    expect(native.read).toHaveBeenCalledWith('test-session-capability');
    expect(native.touch).toHaveBeenCalledWith('test-session-capability', 30);
  });
  it.each(['AUTH_CANCELLED', 'AUTH_FAILED'])('não lê dados em %s', async (code) => {
    native.unlock.mockRejectedValue(Object.assign(new Error('test error'), { code }));
    const { result } = await renderHook(() => useGuardian(), { wrapper: GuardianProvider });
    await waitFor(() => expect(result.current.state).not.toMatch(/INITIALIZING|AUTHENTICATING/));
    expect(result.current.state).toBe('LOCKED');
    expect(native.read).not.toHaveBeenCalled();
    expect(result.current.rows).toEqual([]);
  });
  it('impede criação/abertura sem bloqueio do dispositivo', async () => {
    native.status.mockResolvedValue({
      exists: false,
      secure: false,
      protection: 'none',
      interrupted: false,
    });
    const { result } = await renderHook(() => useGuardian(), { wrapper: GuardianProvider });
    await waitFor(() => expect(result.current.state).toBe('LOCKED'));
    await act(() => result.current.unlock());
    expect(native.unlock).not.toHaveBeenCalled();
    expect(native.read).not.toHaveBeenCalled();
  });
  it('sinaliza chave invalidada sem criar outro cofre', async () => {
    native.unlock.mockRejectedValue(
      Object.assign(new Error('test error'), { code: 'KEY_INVALIDATED' }),
    );
    const { result } = await renderHook(() => useGuardian(), { wrapper: GuardianProvider });
    await waitFor(() => expect(result.current.state).toBe('KEY_INVALIDATED'));
    expect(native.unlock).toHaveBeenCalledTimes(1);
    expect(native.read).not.toHaveBeenCalled();
  });
  it('descarta os resumos quando o nativo revoga a sessão', async () => {
    native.read.mockResolvedValue(
      JSON.stringify({ version: 1, revision: 1, credentials: [credential()] }),
    );
    const { result } = await renderHook(() => useGuardian(), { wrapper: GuardianProvider });
    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    await act(async () => onLock());
    expect(result.current.state).toBe('LOCKED');
    expect(result.current.rows).toEqual([]);
    await expect(result.current.repo.list()).rejects.toThrow();
  });
  it('arquivo corrompido mantém a interface privada fechada', async () => {
    native.read.mockResolvedValue('{invalid');
    const { result } = await renderHook(() => useGuardian(), { wrapper: GuardianProvider });
    await waitFor(() => expect(result.current.state).toBe('ERROR'));
    expect(result.current.rows).toEqual([]);
  });
});
