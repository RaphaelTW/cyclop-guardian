import { Platform } from 'react-native';
import { requireNativeModule } from 'expo-modules-core';
import * as ScreenCapture from 'expo-screen-capture';

let privacyQueue: Promise<void> = Promise.resolve();

export function configureScreenPrivacy(captureProtection: boolean): Promise<void> {
  const platform = Platform.OS;
  // Serialize preference changes and Strict Mode remounts: Expo's tag deduplication
  // must not resolve a later request before the first native activation finishes.
  const operation = privacyQueue.catch(() => {}).then(async () => {
    if (platform === 'android') {
      if (captureProtection) await ScreenCapture.preventScreenCaptureAsync('guardian');
      else await ScreenCapture.allowScreenCaptureAsync('guardian');
      return;
    }
    if (platform === 'ios') {
      // Public UIKit notifications and an opaque cover; no secure-text-field layer tricks.
      await requireNativeModule<{ protect(enabled: boolean): Promise<void> }>('GuardianPrivacy')
        .protect(captureProtection);
      return;
    }
    throw new Error('Plataforma sem proteção de privacidade.');
  });
  privacyQueue = operation;
  return operation;
}
