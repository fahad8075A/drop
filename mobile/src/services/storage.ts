import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Universal key-value storage wrapper
 * Uses Expo SecureStore on native platforms and fallbacks safely
 */
export const storage = {
  async getItem(key: string): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          return window.localStorage.getItem(key);
        }
        return null;
      }
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.warn(`[storage] Error reading key "${key}":`, error);
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(key, value);
        }
        return;
      }
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.warn(`[storage] Error setting key "${key}":`, error);
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem(key);
        }
        return;
      }
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.warn(`[storage] Error removing key "${key}":`, error);
    }
  },
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'droppilot_auth_token',
  USER_DATA: 'droppilot_user_data',
  SELECTED_STORE_ID: 'droppilot_selected_store_id',
  API_BASE_URL: 'droppilot_api_base_url',
};

