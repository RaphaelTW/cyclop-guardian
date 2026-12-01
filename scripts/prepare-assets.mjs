import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { Buffer } from 'node:buffer';
const root = 'node_modules/@codedgar/puppertino';
mkdirSync('assets/puppertino', { recursive: true });
cpSync(`${root}/dist/css`, 'assets/puppertino/css', { recursive: true });
cpSync(`${root}/src/js`, 'assets/puppertino/js', { recursive: true });
cpSync(`${root}/LICENSE`, 'assets/puppertino/LICENSE.txt');
function inline(file) {
  return readFileSync(`${root}/dist/css/${file}`, 'utf8').replace(
    /@import url\(['"]([^'"]+)['"]\);/g,
    (_, next) => inline(next),
  );
}
const css = inline('puppertino-mobile.css');
if (/url\(\s*['"]?https?:/i.test(css)) throw new Error('Runtime network resource in CSS');
const helpers = ['segmented_controls.js'].map((f) => readFileSync(`${root}/src/js/${f}`, 'utf8'));
const app = readFileSync('src/components/puppertino/vault-dom.js', 'utf8');
const extra = readFileSync('src/components/puppertino/vault.css', 'utf8');
const html = readFileSync('src/components/puppertino/vault.html', 'utf8');
const scripts = [...helpers, app];
const hashes = scripts
  .map((s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`)
  .join(' ');
const csp = `default-src 'none'; script-src ${hashes}; style-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; font-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'`;
const document = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><style>${css}\n${extra}</style></head><body class="p-type p-mobile">${html}${scripts.map((s) => `<script>${s}</script>`).join('')}</body></html>`;
writeFileSync('assets/puppertino/vault.html', document);
writeFileSync(
  'src/components/puppertino/bundle.ts',
  `// Generated from Puppertino 2.0.0 originals. Run npm run assets.\nexport const LOCAL_HTML = ${JSON.stringify(document)};\n`,
);
mkdirSync('assets/images', { recursive: true });
const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#BD93F9"/><stop offset="1" stop-color="#7545C0"/></linearGradient></defs><rect width="1024" height="1024" rx="230" fill="#15111E"/><path d="M512 148 788 256v224c0 187-119 322-276 398-157-76-276-211-276-398V256Z" fill="none" stroke="url(#g)" stroke-width="38" stroke-linejoin="round"/><path d="M300 468q212-244 424 0-212 244-424 0Z" fill="none" stroke="#F6EEFF" stroke-width="32"/><circle cx="512" cy="468" r="76" fill="url(#g)"/><circle cx="532" cy="446" r="20" fill="#F6EEFF"/><path d="m456 674 39 39 79-85" fill="none" stroke="#BD93F9" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
writeFileSync('assets/images/logo.svg', logo);
await sharp(Buffer.from(logo)).png().toFile('assets/images/icon.png');
const foreground = logo.replace('<rect width="1024" height="1024" rx="230" fill="#15111E"/>', '');
await sharp(Buffer.from(foreground))
  .resize(360)
  .extend({ top: 36, bottom: 36, left: 36, right: 36, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toFile('assets/images/adaptive-icon.png');
await sharp(Buffer.from(logo)).resize(360).png().toFile('assets/images/splash.png');
console.log('Bundled local Puppertino CSS, original helpers, strict CSP and icons.');
