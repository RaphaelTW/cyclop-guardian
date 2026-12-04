import { Linking } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import jsQR from 'jsqr';
import { copyDonationPixKey, DONATION_PIX_KEY, openProjectRepository } from '../src/services/projectSupport';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn().mockResolvedValue(undefined) }));
afterEach(() => { jest.clearAllMocks(); jest.restoreAllMocks(); });

it('copia exatamente a chave pública fornecida, sem abrir um serviço externo', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await copyDonationPixKey();
  expect(Clipboard.setStringAsync).toHaveBeenCalledWith('c15b0dc5-808e-4b1b-aa90-6ff25ae1c0d9');
  expect(open).not.toHaveBeenCalled();
});

it('bloqueia o cofre antes de abrir somente o repositório fixo', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const lock = jest.fn();
  await openProjectRepository(lock);
  expect(lock).toHaveBeenCalledTimes(1);
  expect(open).toHaveBeenCalledWith('https://github.com/RaphaelTW/cyclop-guardian');
  expect(lock.mock.invocationCallOrder[0]).toBeLessThan(open.mock.invocationCallOrder[0]);
});

it('não abre o navegador se o bloqueio nativo falhar', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await expect(openProjectRepository(() => { throw new Error('bloqueio indisponível'); })).rejects.toThrow();
  expect(open).not.toHaveBeenCalled();
});

it('propaga falhas do navegador e da área de transferência para a interface', async () => {
  jest.spyOn(Linking, 'openURL').mockRejectedValueOnce(new Error('sem navegador'));
  await expect(openProjectRepository(jest.fn())).rejects.toThrow('sem navegador');
  jest.mocked(Clipboard.setStringAsync).mockRejectedValueOnce(new Error('sem clipboard'));
  await expect(copyDonationPixKey()).rejects.toThrow('sem clipboard');
});

it.each([248, 300])('o QR Code local preserva o payload do print e o destinatário em %ipx', async size => {
  const svg = readFileSync(join(__dirname, '../assets/images/donation-pix.svg'));
  const { data, info } = await sharp(svg).resize(size, size).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const decoded = jsQR(new Uint8ClampedArray(data), info.width, info.height);
  expect(decoded).not.toBeNull();
  const payload = decoded!.data;
  expect(payload).toContain(`br.gov.bcb.pix0136${DONATION_PIX_KEY}`);
  expect(createHash('sha256').update(payload, 'utf8').digest('hex'))
    .toBe('5de56fbf868c6a0ec6280e2a8ee263d7eb32d591422eb32ce1a1932b16eaf858');
});
