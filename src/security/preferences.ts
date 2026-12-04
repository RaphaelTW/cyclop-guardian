export interface SecurityPreferences {
  idleSeconds: 15 | 30 | 60 | 120 | 300;
  revealAuth: boolean;
  copyAuth: boolean;
  captureProtection: boolean;
  clipboardSeconds: 10 | 15 | 30 | 60;
  displaySeconds: 15 | 30 | 60;
}

export const defaultSecurityPreferences: SecurityPreferences = {
  idleSeconds: 30, revealAuth: true, copyAuth: true, captureProtection: true,
  clipboardSeconds: 15, displaySeconds: 15,
};

export function readSecurityPreferences(value: string | null): SecurityPreferences {
  if (!value) return defaultSecurityPreferences;
  try {
    const data = JSON.parse(value);
    return {
      idleSeconds: [15, 30, 60, 120, 300].includes(data.idleSeconds) ? data.idleSeconds : 30,
      revealAuth: typeof data.revealAuth === 'boolean' ? data.revealAuth : true,
      copyAuth: typeof data.copyAuth === 'boolean' ? data.copyAuth : true,
      captureProtection: typeof data.captureProtection === 'boolean' ? data.captureProtection : true,
      clipboardSeconds: [10, 15, 30, 60].includes(data.clipboardSeconds) ? data.clipboardSeconds : 15,
      displaySeconds: [15, 30, 60].includes(data.displaySeconds) ? data.displaySeconds : 15,
    };
  } catch { return defaultSecurityPreferences; }
}
