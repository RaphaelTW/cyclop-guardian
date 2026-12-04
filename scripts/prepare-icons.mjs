import sharp from 'sharp';

const portrait = 'assets/images/cyclops-portrait.png';
await Promise.all([
  sharp(portrait).resize(1024, 1024, { kernel: 'nearest' }).png().toFile('assets/images/icon.png'),
  sharp(portrait).resize(432, 432, { kernel: 'nearest' }).png().toFile('assets/images/android-icon-foreground.png'),
  sharp(portrait).resize(360, 360, { kernel: 'nearest' }).png().toFile('assets/images/splash-icon.png'),
]);
