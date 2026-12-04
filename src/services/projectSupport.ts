import { Linking } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { REPOSITORY } from './githubUpdates';

// Public donation address supplied by the maintainer. Never read vault records here.
export const DONATION_PIX_KEY = 'c15b0dc5-808e-4b1b-aa90-6ff25ae1c0d9';

export async function copyDonationPixKey(): Promise<void> {
  await Clipboard.setStringAsync(DONATION_PIX_KEY);
}

export async function openProjectRepository(lock: () => void): Promise<void> {
  lock();
  await Linking.openURL(REPOSITORY);
}
