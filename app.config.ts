import type { ExpoConfig } from 'expo/config';

const production = process.env.EAS_BUILD_PROFILE === 'production';
const config: ExpoConfig = {
  name: 'Ciclope Guardian', slug: 'ciclope-guardian', owner: 'raphael.tw22', version: '2.2.2',
  platforms: ['android'],
  scheme: 'ciclopeguardian', orientation: 'portrait', userInterfaceStyle: 'automatic',
  icon: './assets/images/icon.png',
  ios: { bundleIdentifier: 'com.ciclope.guardian', supportsTablet: true,
    infoPlist: { NSFaceIDUsageDescription: 'Use o Face ID para proteger o cofre de senhas.' } },
  android: { package: 'com.ciclope.guardian', versionCode: 3, allowBackup: false,
    blockedPermissions: [
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.VIBRATE',
      'android.permission.USE_FINGERPRINT',
      ...(production ? ['android.permission.SYSTEM_ALERT_WINDOW'] : []),
    ],
    permissions: ['INTERNET', 'REQUEST_INSTALL_PACKAGES'],
    adaptiveIcon: { backgroundColor: '#0B090D', foregroundImage: './assets/images/android-icon-foreground.png' } },
  updates: { enabled: false },
  plugins: ['expo-router', 'expo-dev-client', 'expo-document-picker', 'expo-sharing', './plugins/withGuardianPrivacy',
    ['expo-secure-store', { faceIDPermission: 'Use o Face ID para proteger o cofre de senhas.' }],
    ['expo-build-properties', { android: { minSdkVersion: 30 }, ios: { deploymentTarget: '16.4' } }],
    ['expo-splash-screen', { backgroundColor: '#0B090D', image: './assets/images/splash-icon.png', imageWidth: 180 }]],
  experiments: { typedRoutes: true },
  extra: { eas: { projectId: 'd22c8037-c46c-469f-92a3-3f01f14a1be4' } },
};
export default config;
