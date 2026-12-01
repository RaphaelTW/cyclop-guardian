export const themeNames = [
  'Light',
  'Dark',
  'Aura Light',
  'Aura Dark',
  'Sunset',
  'Red Cherry Blossom',
  'Blue Berry',
  'Rainbow',
  'Synthwave',
] as const;
export type ThemeName = (typeof themeNames)[number];
export interface Tokens {
  background: string;
  surface: string;
  secondarySurface: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  divider: string;
  success: string;
  warning: string;
  danger: string;
  input: string;
  shadow: string;
  gradient: string;
  dark: boolean;
}
const starts: Record<ThemeName, [string, string, string, boolean]> = {
  Light: ['#F2F2F7', '#FFFFFF', '#005DC7', false],
  Dark: ['#080809', '#1C1C1E', '#64ABFF', true],
  'Aura Light': ['#F1EEFB', '#FFFFFF', '#7440B8', false],
  'Aura Dark': ['#15111E', '#241E30', '#BD93F9', true],
  Sunset: ['#FFF0E5', '#FFF9F3', '#AD4223', false],
  'Red Cherry Blossom': ['#FFF0F3', '#FFFFFF', '#BC2852', false],
  'Blue Berry': ['#EAF1FF', '#F9FBFF', '#3459BC', false],
  Rainbow: ['#F5EFFF', '#FFFFFF', '#7D37BB', false],
  Synthwave: ['#140D29', '#24143F', '#FF69CD', true],
};
export const themes = Object.fromEntries(
  themeNames.map((name) => {
    const [background, surface, primary, dark] = starts[name];
    return [
      name,
      {
        background,
        surface,
        primary,
        dark,
        secondarySurface: dark ? '#302B3C' : '#EAE7F0',
        secondary: name === 'Synthwave' ? '#6CE8EF' : dark ? '#B2A7C7' : '#655975',
        accent: primary,
        text: dark ? '#F9F6FF' : '#211C2B',
        textSecondary: dark ? '#CBC2D9' : '#5D526B',
        textTertiary: dark ? '#B8AEC8' : '#716579',
        border: dark ? '#63566F' : '#9E91AE',
        divider: dark ? '#51455F' : '#D7CDDF',
        success: dark ? '#70E0A8' : '#207345',
        warning: dark ? '#FFD280' : '#885300',
        danger: dark ? '#FF9BA8' : '#B7223A',
        input: dark ? '#191321' : '#F5F2F9',
        shadow: '#00000026',
        gradient:
          name === 'Rainbow'
            ? 'linear-gradient(120deg,#7D37BB,#2E66BD,#27744A)'
            : `linear-gradient(135deg,${primary},${surface})`,
      } satisfies Tokens,
    ];
  }),
) as Record<ThemeName, Tokens>;
export const metrics = { radius: 16, row: 52, touch: 48, page: 20, gap: 12, title: 34 } as const;
export function cssTokens(t: Tokens): Record<string, string> {
  return {
    '--guardian-bg': t.background,
    '--guardian-surface': t.surface,
    '--guardian-text': t.text,
    '--guardian-secondary': t.textSecondary,
    '--guardian-primary': t.primary,
    '--guardian-divider': t.divider,
    '--guardian-input': t.input,
    '--guardian-gradient': t.gradient,
    '--guardian-accent': t.secondary,
    '--p-system-blue': t.primary,
    '--p-color-accent': t.primary,
    '--p-label': t.text,
    '--p-secondary-label': t.textSecondary,
    '--p-system-background': t.surface,
    '--p-system-grouped-background': t.background,
    '--p-sys-blue': t.primary,
    '--p-control-accent': t.primary,
    '--p-ios-label': t.text,
    '--p-ios-label-secondary': t.textSecondary,
    '--p-bg-grouped-primary': t.background,
    '--p-bg-grouped-secondary': t.surface,
    '--p-list-touch-bg': t.surface,
    '--p-list-text': t.text,
    '--p-list-touch-secondary': t.textSecondary,
    '--p-list-touch-separator': t.divider,
    '--p-list-touch-pressed': t.input,
  };
}
