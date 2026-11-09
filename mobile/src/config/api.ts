import { storage, STORAGE_KEYS } from '../services/storage';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://drop-1-g1wz.onrender.com/api/v1';

export const DEFAULT_API_BASE_URL = API_BASE_URL;

let cachedApiUrl: string = API_BASE_URL;

export async function getApiBaseUrl(): Promise<string> {
  const storedUrl = await storage.getItem(STORAGE_KEYS.API_BASE_URL);

  // Automatically purge any obsolete local IP addresses from storage
  if (storedUrl) {
    if (
      storedUrl.includes('192.168.1.59') ||
      storedUrl.includes('localhost') ||
      storedUrl.includes('127.0.0.1')
    ) {
      await storage.removeItem(STORAGE_KEYS.API_BASE_URL);
      cachedApiUrl = API_BASE_URL;
    } else {
      cachedApiUrl = storedUrl.trim();
    }
  } else {
    cachedApiUrl = API_BASE_URL;
  }

  if (__DEV__) {
    console.log(`[API Config] Effective Base URL: ${cachedApiUrl}`);
  }

  return cachedApiUrl;
}

export async function setApiBaseUrl(url: string): Promise<void> {
  cachedApiUrl = url.trim();
  await storage.setItem(STORAGE_KEYS.API_BASE_URL, cachedApiUrl);
}

export async function resetApiBaseUrl(): Promise<void> {
  cachedApiUrl = API_BASE_URL;
  await storage.removeItem(STORAGE_KEYS.API_BASE_URL);
}
