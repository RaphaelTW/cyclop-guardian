import { newerVersion, parseRelease, REPOSITORY } from '../../src/services/updates/github';
const release = (version = '1.1.0') => ({
  tag_name: `v${version}`,
  draft: false,
  prerelease: false,
  assets: [
    {
      name: `ciclope-guardian-${version}.apk`,
      browser_download_url: `${REPOSITORY}/releases/download/v${version}/ciclope-guardian-${version}.apk`,
      digest: 'sha256:' + 'a'.repeat(64),
      size: 1000,
    },
  ],
});
describe('GitHub updates', () => {
  it.each([
    ['1.0.1', '1.0.0'],
    ['1.10.0', '1.9.0'],
    ['2.0.0', '1.99.99'],
  ])('compares %s > %s', (a, b) => expect(newerVersion(a, b)).toBe(true));
  it.each(['1.0.0', '0.9.9', '1.2.0-beta', 'bad', '99999999999.0.0'])(
    'rejects old/invalid version %s',
    (v) => expect(parseRelease(release(v), '1.0.0')).toBeNull(),
  );
  it('accepts public matching APK and digest', () =>
    expect(parseRelease(release(), '1.0.0')?.version).toBe('1.1.0'));
  it('ignores a release awaiting its APK', () =>
    expect(parseRelease({ ...release(), assets: [] }, '1.0.0')).toBeNull());
  it('rejects drafts and prereleases', () => {
    expect(parseRelease({ ...release(), draft: true }, '1.0.0')).toBeNull();
    expect(parseRelease({ ...release(), prerelease: true }, '1.0.0')).toBeNull();
  });
  it.each([
    'http://github.com/file.apk',
    'https://evil.invalid/file.apk',
    'https://github.com/Other/Repo/file.apk',
  ])('rejects arbitrary source %s', (url) => {
    const r = release();
    r.assets[0]!.browser_download_url = url;
    expect(parseRelease(r, '1.0.0')).toBeNull();
  });
  it('rejects missing digest and oversized file', () => {
    const r = release();
    r.assets[0]!.digest = '';
    expect(parseRelease(r, '1.0.0')).toBeNull();
    r.assets[0]!.digest = 'sha256:' + 'a'.repeat(64);
    r.assets[0]!.size = 300 * 1024 * 1024;
    expect(parseRelease(r, '1.0.0')).toBeNull();
  });
});
