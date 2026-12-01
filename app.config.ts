import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Ciclope Guardian',
  slug: 'ciclope-guardian',
  version: '1.0.0',
  scheme: 'ciclope-guardian',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  icon: './assets/images/icon.png',
  ios: {
    bundleIdentifier: 'com.ciclope.guardian',
    supportsTablet: true,
    infoPlist: {
      NSFaceIDUsageDescription: 'Autentique para liberar a chave do seu cofre.',
      UIFileSharingEnabled: false,
      LSSupportsOpeningDocumentsInPlace: false,
    },
  },
  android: {
    package: 'com.ciclope.guardian',
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon.png',
      backgroundColor: '#15111E',
    },
    permissions: ['USE_BIOMETRIC', 'INTERNET', 'REQUEST_INSTALL_PACKAGES'],
    blockedPermissions: ['READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE', 'SYSTEM_ALERT_WINDOW'],
  },
  plugins: [
    'expo-router',
    'expo-dev-client',
    'expo-document-picker',
    'expo-sharing',
    'expo-status-bar',
    'expo-font',
    'expo-notifications',
    ['expo-local-authentication', { faceIDPermission: 'Autentique para abrir seu cofre.' }],
    [
      'expo-splash-screen',
      { image: './assets/images/splash.png', imageWidth: 180, backgroundColor: '#15111E' },
    ],
    [
      'expo-build-properties',
      {
        android: {
          minSdkVersion: 30,
          ...(process.platform === 'win32' ? { cmakeVersion: '3.31.6' } : {}),
        },
        ios: { deploymentTarget: '16.4' },
      },
    ],
    './plugins/withGuardian',
  ],
  experiments: { typedRoutes: false },
  extra: { router: {} },
};
export default config;
