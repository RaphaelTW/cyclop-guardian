import { requireOptionalNativeModule } from 'expo-modules-core';
export const updater = requireOptionalNativeModule<{
  download(url: string, digest: string, version: string, size: number): Promise<void>;
  install(): Promise<boolean>;
  discard(): Promise<void>;
}>('GuardianUpdater');
