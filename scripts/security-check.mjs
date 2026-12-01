import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`],
  );
}
for (const file of files('src')
  .concat(files('app'))
  .filter(
    (f) => /\.(ts|tsx|js)$/.test(f) && !f.endsWith('bundle.ts') && !f.endsWith('licenses.ts'),
  )) {
  const text = readFileSync(file, 'utf8');
  assert(
    !/\bconsole\.(?:log|debug|info|warn|error)\s*\(/.test(text),
    `Application logging: ${file}`,
  );
  assert(
    !/\beval\s*\(|XMLHttpRequest|AsyncStorage|localStorage|sessionStorage|indexedDB/.test(text),
    `Forbidden app capability: ${file}`,
  );
  if (file !== 'src/services/updates/github.ts')
    assert(!/\bfetch\s*\(/.test(text), `Network outside updater: ${file}`);
}
const dom = new JSDOM(readFileSync('assets/puppertino/vault.html', 'utf8'));
const csp = dom.window.document
  .querySelector('meta[http-equiv="Content-Security-Policy"]')
  ?.getAttribute('content');
assert(csp?.includes("connect-src 'none'"));
assert(csp.includes("default-src 'none'"));
assert.equal(
  dom.window.document.querySelectorAll('script[src],iframe,link[href],img[src]').length,
  0,
);
for (const script of dom.window.document.querySelectorAll('script'))
  assert(csp.includes(createHash('sha256').update(script.textContent).digest('base64')));
assert(!csp.includes('unsafe-eval'));
dom.window.close();
const android = readFileSync(
  'modules/guardian-security/android/src/main/java/com/ciclope/security/GuardianSecurityModule.kt',
  'utf8',
);
const ios = readFileSync('modules/guardian-security/ios/GuardianSecurityModule.swift', 'utf8');
assert(
  android.includes('setUserAuthenticationRequired(true)') &&
    android.includes('AUTH_DEVICE_CREDENTIAL') &&
    !android.includes('BIOMETRIC_WEAK'),
);
assert(
  ios.includes('kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly') && ios.includes('.userPresence'),
);
assert(!/\b(?:Log\.|print\(|NSLog\()/m.test(android + '\n' + ios));
const ignored = execFileSync(
  'git',
  ['check-ignore', 'teste', 'local-import.txt', 'sample.vault', 'sample.cguardian', 'signing.jks'],
  { encoding: 'utf8' },
)
  .trim()
  .split(/\r?\n/);
assert.equal(ignored.length, 5);
let moduleIgnored = false;
try {
  execFileSync('git', [
    'check-ignore',
    '--quiet',
    'modules/guardian-security/android/src/main/java/com/ciclope/security/GuardianSecurityModule.kt',
  ]);
  moduleIgnored = true;
} catch {
  /* expected nonzero: native source must be tracked */
}
assert(!moduleIgnored, 'Native source must not be gitignored');
const intermediates = 'android/app/build/intermediates';
const manifests = existsSync(intermediates)
  ? files(intermediates).filter(
      (f) => f.endsWith('/AndroidManifest.xml') && /merged_manifests?\/release\//.test(f),
    )
  : [];
for (const manifest of manifests) {
  const text = readFileSync(manifest, 'utf8');
  assert(text.includes('android.permission.INTERNET'), `Updater requires INTERNET: ${manifest}`);
  assert(text.includes('android.permission.REQUEST_INSTALL_PACKAGES'));
  assert(text.includes('android:allowBackup="false"'));
  const xml = new JSDOM(text, { contentType: 'text/xml' });
  const application = xml.window.document.querySelector('manifest > application');
  assert(application, `Missing application: ${manifest}`);
  const debuggable = application.getAttribute('android:debuggable');
  // Android defaults an absent attribute to false; reject true and unresolved values.
  assert(debuggable === null || debuggable === 'false', `Debuggable release: ${manifest}`);
  xml.window.close();
}
console.log(
  `Static security checks passed; ${manifests.length} merged release manifest(s) inspected. No device leak claim is implied.`,
);
