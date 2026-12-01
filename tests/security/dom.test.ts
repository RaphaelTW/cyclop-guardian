/** @jest-environment node */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { cssTokens, themes } from '../../src/themes/tokens';
import { summary } from '../../src/domain/credential';
import { credential } from '../fixtures/credentials';
describe('renderer local Puppertino', () => {
  it('renderiza nomes como texto e mantém senhas fora do DOM', () => {
    const html = readFileSync('assets/puppertino/vault.html', 'utf8');
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'about:blank' });
    const item = credential({ name: '<img src=x onerror=alert(1)>' });
    dom.window.dispatchEvent(
      new dom.window.MessageEvent('message', {
        data: JSON.stringify({
          rows: [summary(item)],
          tokens: cssTokens(themes.Light),
          dark: false,
        }),
      }),
    );
    expect(dom.window.document.querySelectorAll('#rows img')).toHaveLength(0);
    expect(dom.window.document.querySelector('#rows')?.textContent).toContain(item.name);
    expect(dom.window.document.body.textContent).not.toContain(item.password);
    expect(dom.window.document.body.textContent).not.toContain(item.username);
    dom.window.close();
  });
  it('fixa hashes de todos os scripts e bloqueia conexões', () => {
    const dom = new JSDOM(readFileSync('assets/puppertino/vault.html', 'utf8'));
    const csp = dom.window.document
      .querySelector('meta[http-equiv="Content-Security-Policy"]')!
      .getAttribute('content')!;
    expect(csp).toContain("connect-src 'none'");
    expect(csp).toContain("default-src 'none'");
    expect(csp).not.toContain('unsafe-eval');
    for (const script of dom.window.document.querySelectorAll('script'))
      expect(csp).toContain(createHash('sha256').update(script.textContent!).digest('base64'));
    dom.window.close();
  });
});
