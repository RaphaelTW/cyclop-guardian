import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const directory = join(__dirname, '../assets/phosphor');
const manifest = JSON.parse(readFileSync(join(directory, 'manifest.json'), 'utf8')) as { version: string; assets: string[] };

it('empacota os ícones Phosphor fixados e a licença MIT integral', () => {
  expect(manifest.version).toBe('2.1.1');
  expect(readFileSync(join(directory, 'LICENSE'), 'utf8')).toContain('Permission is hereby granted, free of charge');
  for (const name of manifest.assets) {
    const svg = readFileSync(join(directory, name), 'utf8');
    expect(svg).toMatch(/<svg\b/);
    expect(svg).not.toMatch(/<script\b|<foreignObject\b|(?:href|src)=["']https?:|url\(https?:/i);
  }
});

it('os SVGs são renderizáveis no tamanho usado pelas abas, sem buscar recursos externos', async () => {
  for (const name of manifest.assets) {
    const svg = readFileSync(join(directory, name));
    const { data, info } = await sharp(svg).resize(22, 22).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect(info.width).toBe(22);
    expect(info.height).toBe(22);
    expect(data.some((value, index) => index % 4 === 3 && value > 0)).toBe(true);
  }
});
