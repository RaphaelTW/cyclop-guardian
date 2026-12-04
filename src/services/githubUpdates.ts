export const RELEASES_API =
  'https://api.github.com/repos/RaphaelTW/cyclop-guardian/releases/latest';
export const REPOSITORY = 'https://github.com/RaphaelTW/cyclop-guardian';
export const MAX_APK_BYTES = 200 * 1024 * 1024;
export interface AppUpdate {
  version: string;
  url: string;
  digest: string;
  size: number;
}
function versionParts(value: string): number[] | null {
  if (!/^\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(value)) return null;
  return value.split('.').map(Number);
}
export function newerVersion(candidate: string, installed: string): boolean {
  const a = versionParts(candidate),
    b = versionParts(installed);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i]! > b[i]!;
  }
  return false;
}
export function parseRelease(value: unknown, installed: string): AppUpdate | null {
  if (!value || typeof value !== 'object') return null;
  const r = value as Record<string, unknown>;
  if (r.draft !== false || r.prerelease !== false || typeof r.tag_name !== 'string') return null;
  const version = r.tag_name.replace(/^v/, '');
  if (
    r.tag_name !== `v${version}` ||
    !newerVersion(version, installed) ||
    !Array.isArray(r.assets) ||
    r.assets.length > 100
  )
    return null;
  const name = `ciclope-guardian-${version}.apk`;
  const url = `${REPOSITORY}/releases/download/v${version}/${name}`;
  const asset = r.assets.find(
    (a: unknown) => a && typeof a === 'object' && (a as Record<string, unknown>).name === name,
  ) as Record<string, unknown> | undefined;
  if (
    !asset ||
    asset.browser_download_url !== url ||
    typeof asset.digest !== 'string' ||
    !/^sha256:[a-f0-9]{64}$/.test(asset.digest) ||
    typeof asset.size !== 'number' ||
    !Number.isSafeInteger(asset.size) ||
    asset.size < 1 ||
    asset.size > MAX_APK_BYTES
  )
    return null;
  return { version, url, digest: asset.digest.slice(7), size: asset.size };
}
/** The only JS network client: public release metadata, with no vault/account payload. */
export async function checkGitHubRelease(installed: string): Promise<AppUpdate | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(RELEASES_API, {
      signal: controller.signal,
      credentials: 'omit',
      redirect: 'error',
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('UPDATE_CHECK_FAILED');
    const text = await response.text();
    if (text.length > 256 * 1024) throw new Error('UPDATE_RESPONSE_TOO_LARGE');
    return parseRelease(JSON.parse(text) as unknown, installed);
  } finally {
    clearTimeout(timeout);
  }
}
