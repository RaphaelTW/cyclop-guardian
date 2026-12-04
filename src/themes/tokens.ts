export type ThemeName = 'Dark Fantasy' | 'Light' | 'Dark' | 'Aura Light' | 'Aura Dark' | 'Sunset' |
  'Red Cherry Blossom' | 'Blue Berry' | 'Rainbow' | 'Synthwave';
export type ThemeChoice = ThemeName | 'Sistema';
export interface Tokens {
  background: string; surface: string; secondarySurface: string; primary: string;
  onPrimary: string; onDanger: string;
  secondary: string; accent: string; text: string; secondaryText: string;
  tertiaryText: string; border: string; divider: string; success: string;
  warning: string; danger: string; input: string; shadow: string;
  gradient: [string, string]; dark: boolean;
}

const core = (background: string, surface: string, primary: string, dark = false,
  gradient: [string, string] = [primary, primary]): Tokens => ({
  background, surface, secondarySurface: dark ? '#2C2C2E' : '#F7F7FA',
  primary, onPrimary: '#FFFFFF', onDanger: '#FFFFFF',
  secondary: dark ? '#90C2FF' : '#58657C', accent: primary,
  text: dark ? '#FFFFFF' : '#1C1C1E', secondaryText: dark ? '#98989D' : '#6C6C70',
  tertiaryText: '#8E8E93', border: dark ? '#38383A' : '#D1D1D6',
  divider: dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.18)', success: dark ? '#30D158' : '#34C759',
  warning: dark ? '#FF9F0A' : '#FF9500', danger: dark ? '#FF453A' : '#FF3B30',
  input: dark ? '#2C2C2E' : '#F2F2F7', shadow: '#000000', gradient, dark,
});

export const themes: Record<ThemeName, Tokens> = {
  'Dark Fantasy': {
    ...core('#0B090D', '#1A1519', '#D9A94F', true, ['#D9A94F', '#8C2825']),
    secondarySurface: '#292027', onPrimary: '#160E0A', onDanger: '#160E0A',
    secondary: '#BE5A4A', accent: '#E35B42', text: '#F5E8D4',
    secondaryText: '#C7B39A', tertiaryText: '#AB967F', border: '#796044',
    divider: '#49372F', success: '#99C590', warning: '#EBC374',
    danger: '#F28D82', input: '#100D11',
  },
  Light: core('#F2F2F7', '#FFFFFF', '#007AFF'),
  Dark: core('#000000', '#1C1C1E', '#0A84FF', true),
  'Aura Light': core('#F1EEFB', '#FFFFFF', '#8050C4'),
  'Aura Dark': core('#15111E', '#241E30', '#BD93F9', true),
  Sunset: core('#FFF0E5', '#FFF9F3', '#C65330'),
  'Red Cherry Blossom': core('#FFF0F3', '#FFFFFF', '#C73161'),
  'Blue Berry': core('#EAF1FF', '#F9FBFF', '#345CC4'),
  Rainbow: core('#F5EFFF', '#FFFFFF', '#8644CC', false, ['#8644CC', '#2481C2']),
  Synthwave: core('#140D29', '#24143F', '#FF4BC3', true, ['#FF4BC3', '#40D9E8']),
};
export const themeNames = Object.keys(themes) as ThemeName[];
