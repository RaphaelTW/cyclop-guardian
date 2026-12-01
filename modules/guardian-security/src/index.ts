import { requireNativeModule } from 'expo-modules-core';
export interface SecurityStatus {
  exists: boolean;
  secure: boolean;
  protection: string;
  interrupted: boolean;
}
export interface SecurityNative {
  status(): Promise<SecurityStatus>;
  unlock(create: boolean): Promise<string>;
  reauthenticate(token: string): Promise<void>;
  lock(): void;
  touch(token: string, seconds: number): void;
  read(token: string): Promise<string>;
  write(token: string, json: string, expectedRevision: number): Promise<void>;
  readText(token: string, uri: string, limit: number): Promise<string>;
  discardPickedFile(uri: string): Promise<void>;
  exportBackup(token: string, password: string, createdAt: string): Promise<string>;
  decryptBackup(token: string, envelope: string, password: string): Promise<string>;
  recover(token: string): Promise<void>;
  resetInaccessible(confirmation: string): Promise<void>;
  copySensitive(token: string, text: string, seconds: number): Promise<void>;
  clearOwnedClipboard(): void;
  openSecuritySettings(): void;
  setCaptureProtection(enabled: boolean): void;
  addListener(event: 'onLock', listener: () => void): { remove(): void };
}
export const security = requireNativeModule<SecurityNative>('GuardianSecurity');
