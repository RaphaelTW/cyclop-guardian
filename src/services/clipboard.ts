import * as Clipboard from 'expo-clipboard';
import * as Crypto from 'expo-crypto';

let pending: ReturnType<typeof setTimeout> | null = null;
export async function copySensitive(text: string, timeoutMs = 15000): Promise<void> {
  if (pending) clearTimeout(pending);
  const expected = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);
  await Clipboard.setStringAsync(text, { android: { isSensitive: true } });
  pending = setTimeout(async () => {
    try {
      const current = await Clipboard.getStringAsync();
      const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, current);
      if (digest === expected) await Clipboard.setStringAsync('');
    } catch { /* The OS may restrict clipboard access in background. */ }
    pending = null;
  }, timeoutMs);
}
