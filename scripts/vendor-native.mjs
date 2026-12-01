import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
const source = '.vendor/swift-sodium';
const commit = '19d6edbb70bce36891993518cd399a043153007a';
if (!existsSync(source)) {
  mkdirSync('.vendor', { recursive: true });
  execFileSync(
    'git',
    [
      'clone',
      '--depth',
      '1',
      '--branch',
      '0.12.0',
      'https://github.com/jedisct1/swift-sodium.git',
      source,
    ],
    { stdio: 'inherit' },
  );
}
if (
  execFileSync('git', ['-C', source, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== commit
)
  throw new Error('Unexpected libsodium source commit');
mkdirSync('modules/guardian-security/vendor', { recursive: true });
cpSync(
  `${source}/Clibsodium.xcframework`,
  'modules/guardian-security/vendor/Clibsodium.xcframework',
  { recursive: true },
);
// Entry map for CocoaPods static-XCFramework imports, forwarding to the original map.
const framework = 'modules/guardian-security/vendor/Clibsodium.xcframework';
for (const slice of readdirSync(framework)) {
  const headers = `${framework}/${slice}/Headers`;
  if (existsSync(`${headers}/Clibsodium/module.modulemap`))
    writeFileSync(
      `${headers}/module.modulemap`,
      'extern module Clibsodium "Clibsodium/module.modulemap"\n',
    );
}
mkdirSync('assets/licenses', { recursive: true });
cpSync(`${source}/LICENSE`, 'assets/licenses/swift-sodium.txt');
console.log('Clibsodium XCFramework: verified upstream tag 0.12.0');
