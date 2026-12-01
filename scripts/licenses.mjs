import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const pkg = JSON.parse(readFileSync('package.json', 'utf8').replace(/^\uFEFF/, ''));
const texts = ['Ciclope Guardian · MIT\n' + readFileSync('LICENSE', 'utf8')];
for (const name of Object.keys(pkg.dependencies)) {
  const dir = `node_modules/${name}`;
  if (!existsSync(dir)) continue;
  const info = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'));
  const license = readdirSync(dir).find((f) => /^licen[sc]e(?:\.|$)/i.test(f));
  texts.push(
    `${name} ${info.version}\n${info.license ?? 'Consulte a distribuição'}\n${license ? readFileSync(`${dir}/${license}`, 'utf8') : 'Licença disponível no pacote original.'}`,
  );
}
if (existsSync('assets/licenses'))
  for (const file of readdirSync('assets/licenses').filter((f) => f.endsWith('.txt')))
    texts.push(file + '\n' + readFileSync('assets/licenses/' + file, 'utf8'));
const text = texts.join('\n\n────────────────\n\n');
writeFileSync(
  'src/constants/licenses.ts',
  `// Generated from installed dependencies.\nexport const LICENSES = ${JSON.stringify(text)};\n`,
);
writeFileSync(
  'THIRD_PARTY_NOTICES.md',
  '# Créditos e licenças\n\nPuppertino 2.0.0 © codedgar, MIT. Arquivos originais empacotados em assets/puppertino.\n\n' +
    text,
);
