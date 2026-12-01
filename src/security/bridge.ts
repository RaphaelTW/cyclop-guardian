import type { Summary } from '../domain/credential';
export type BridgeAction =
  { action: 'ready' | 'add' | 'backup' | 'lock' | 'activity' } | { action: 'open'; id: string };
export function validateBridge(
  raw: string,
  rows: Summary[],
  authorized: boolean,
): BridgeAction | null {
  if (!authorized || raw.length > 512) return null;
  try {
    const o: unknown = JSON.parse(raw);
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    const obj = o as Record<string, unknown>;
    if (typeof obj.action !== 'string') return null;
    if (
      obj.action === 'open' &&
      Object.keys(obj).length === 2 &&
      typeof obj.id === 'string' &&
      rows.some((r) => r.id === obj.id)
    )
      return { action: 'open', id: obj.id };
    if (
      Object.keys(obj).length === 1 &&
      ['ready', 'add', 'backup', 'lock', 'activity'].includes(obj.action)
    )
      return obj as BridgeAction;
  } catch {
    return null;
  }
  return null;
}
