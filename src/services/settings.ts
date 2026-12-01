import { File, Paths } from 'expo-file-system';
import { ThemeName, themeNames } from '../themes/tokens';
export interface Settings {
  checkUpdates: boolean;
  theme: ThemeName | 'system';
  inactivity: 15 | 30 | 60 | 120 | 300;
  revealAuth: boolean;
  copyAuth: boolean;
  capture: boolean;
  clipboard: 10 | 15 | 30 | 60;
  revealSeconds: 5 | 10 | 15;
  haptics: boolean;
  reminder: boolean;
  lastBackup?: string;
}
export const defaults: Settings = {
  checkUpdates: true,
  theme: 'system',
  inactivity: 30,
  revealAuth: true,
  copyAuth: true,
  capture: true,
  clipboard: 15,
  revealSeconds: 15,
  haptics: true,
  reminder: false,
};
export function sanitizeSettings(value: unknown): Settings {
  const v = (value && typeof value === 'object' ? value : {}) as Partial<Settings>;
  return {
    ...defaults,
    checkUpdates: v.checkUpdates !== false,
    theme:
      v.theme === 'system' || themeNames.includes(v.theme as ThemeName) ? v.theme! : defaults.theme,
    inactivity: [15, 30, 60, 120, 300].includes(v.inactivity!) ? v.inactivity! : 30,
    clipboard: [10, 15, 30, 60].includes(v.clipboard!) ? v.clipboard! : 15,
    revealSeconds: [5, 10, 15].includes(v.revealSeconds!) ? v.revealSeconds! : 15,
    revealAuth: v.revealAuth !== false,
    copyAuth: v.copyAuth !== false,
    capture: v.capture !== false,
    haptics: v.haptics !== false,
    reminder: v.reminder === true,
    lastBackup:
      typeof v.lastBackup === 'string' && Number.isFinite(Date.parse(v.lastBackup))
        ? v.lastBackup
        : undefined,
  };
}
export async function loadSettings(): Promise<Settings> {
  try {
    const f = new File(Paths.document, 'guardian-settings.json');
    return f.exists ? sanitizeSettings(JSON.parse(await f.text())) : defaults;
  } catch {
    return defaults;
  }
}
export function saveSettings(settings: Settings) {
  new File(Paths.document, 'guardian-settings.json').write(
    JSON.stringify(sanitizeSettings(settings)),
  );
}
