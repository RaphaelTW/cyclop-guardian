import React from 'react';
import { Image } from 'expo-image';

// Original Phosphor SVGs, @phosphor-icons/core 2.1.1 (MIT). Bundled offline.
const icons = {
  'key-outline': require('../../../assets/phosphor/bold/key-bold.svg'),
  'key': require('../../../assets/phosphor/bold/key-bold.svg'),
  'archive-outline': require('../../../assets/phosphor/bold/archive-bold.svg'),
  'archive': require('../../../assets/phosphor/bold/archive-bold.svg'),
  'settings-outline': require('../../../assets/phosphor/bold/gear-six-bold.svg'),
  'settings': require('../../../assets/phosphor/bold/gear-six-bold.svg'),
  'chevron-back': require('../../../assets/phosphor/bold/caret-left-bold.svg'),
  'chevron-forward': require('../../../assets/phosphor/bold/caret-right-bold.svg'),
  'search': require('../../../assets/phosphor/bold/magnifying-glass-bold.svg'),
  'close-circle': require('../../../assets/phosphor/fill/x-circle-fill.svg'),
  'checkmark': require('../../../assets/phosphor/bold/check-bold.svg'),
  'finger-print': require('../../../assets/phosphor/bold/fingerprint-bold.svg'),
  'shield-checkmark': require('../../../assets/phosphor/bold/shield-check-bold.svg'),
  'contrast-outline': require('../../../assets/phosphor/bold/circle-half-bold.svg'),
  'lock-closed': require('../../../assets/phosphor/bold/lock-key-bold.svg'),
  'lock-closed-outline': require('../../../assets/phosphor/bold/lock-key-bold.svg'),
  'arrow-down-circle': require('../../../assets/phosphor/bold/arrow-circle-down-bold.svg'),
  'arrow-down': require('../../../assets/phosphor/bold/arrow-down-bold.svg'),
  'arrow-up': require('../../../assets/phosphor/bold/arrow-up-bold.svg'),
  'arrow-down-outline': require('../../../assets/phosphor/bold/arrow-down-bold.svg'),
  'trash': require('../../../assets/phosphor/bold/trash-bold.svg'),
  'heart': require('../../../assets/phosphor/fill/heart-fill.svg'),
  'information': require('../../../assets/phosphor/bold/info-bold.svg'),
  'add': require('../../../assets/phosphor/bold/plus-bold.svg'),
  'star': require('../../../assets/phosphor/fill/star-fill.svg'),
  'star-outline': require('../../../assets/phosphor/regular/star.svg'),
  'logo-github': require('../../../assets/phosphor/bold/github-logo-bold.svg'),
  'copy-outline': require('../../../assets/phosphor/bold/copy-bold.svg'),
  'sunny-outline': require('../../../assets/phosphor/bold/sun-bold.svg'),
  'moon-outline': require('../../../assets/phosphor/bold/moon-bold.svg'),
  'color-palette-outline': require('../../../assets/phosphor/bold/palette-bold.svg'),
  'share-outline': require('../../../assets/phosphor/bold/share-network-bold.svg'),
} as const;

export type IconName = keyof typeof icons;

export function Icon({ name, color, size = 22 }: { name: IconName; color: string; size?: number }) {
  return <Image source={icons[name]} tintColor={color} contentFit="contain" transition={0}
    accessible={false} importantForAccessibility="no" pointerEvents="none" style={{ width: size, height: size }} />;
}
