import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { User } from '../types/auth';
import { Store } from '../types/store';
import { authService } from '../services/auth.service';
import { registerUnauthorizedHandler } from '../services/api';
import { storage, STORAGE_KEYS } from '../services/storage';

interface AuthContextType {
  user: User | null;
  token: string | null;
  stores: Store[];
  selectedStore: Store | null;
  selectedStoreId: string | null;
  subscription: any | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  selectStore: (storeId: string) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Handle unauthorized event from Axios interceptor
  const handleUnauthorized = useCallback(async () => {
    await storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    await storage.removeItem(STORAGE_KEYS.SELECTED_STORE_ID);
    setToken(null);
    setUser(null);
    setStores([]);
    setSelectedStoreId(null);
    setSubscription(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(handleUnauthorized);
  }, [handleUnauthorized]);

  // Restore session from SecureStore on startup
  useEffect(() => {
    async function restoreSession() {
      try {
        const storedToken = await storage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        if (storedToken) {
          setToken(storedToken);
          const currentUserData = await authService.getCurrentUser();
          setUser(currentUserData.user);
          setStores(currentUserData.stores || []);
          setSubscription(currentUserData.subscription || null);

          // Restore previously selected store if valid, else pick first store
          const storedStoreId = await storage.getItem(STORAGE_KEYS.SELECTED_STORE_ID);
          const hasStoredStore = currentUserData.stores?.some((s: Store) => s.id === storedStoreId);

          if (storedStoreId && hasStoredStore) {
            setSelectedStoreId(storedStoreId);
          } else if (currentUserData.stores && currentUserData.stores.length > 0) {
            const firstStoreId = currentUserData.stores[0].id;
            setSelectedStoreId(firstStoreId);
            await storage.setItem(STORAGE_KEYS.SELECTED_STORE_ID, firstStoreId);
          }
        }
      } catch (error) {
        console.warn('[AuthContext] Session restore failed or expired:', error);
        // Clear invalid token
        await storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    setIsLoading(true);
    try {
      const response = await authService.login(credentials);
      await storage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
      setToken(response.token);

      // Fetch user profile + stores
      const currentUserData = await authService.getCurrentUser();
      setUser(currentUserData.user);
      setStores(currentUserData.stores || []);
      setSubscription(currentUserData.subscription || null);

      if (currentUserData.stores && currentUserData.stores.length > 0) {
        const defaultStoreId = currentUserData.stores[0].id;
        setSelectedStoreId(defaultStoreId);
        await storage.setItem(STORAGE_KEYS.SELECTED_STORE_ID, defaultStoreId);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: { name: string; email: string; password: string }) => {
    setIsLoading(true);
    try {
      const response = await authService.register(data);
      await storage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
      setToken(response.token);

      const currentUserData = await authService.getCurrentUser();
      setUser(currentUserData.user);
      setStores(currentUserData.stores || []);
      setSubscription(currentUserData.subscription || null);

      if (currentUserData.stores && currentUserData.stores.length > 0) {
        const defaultStoreId = currentUserData.stores[0].id;
        setSelectedStoreId(defaultStoreId);
        await storage.setItem(STORAGE_KEYS.SELECTED_STORE_ID, defaultStoreId);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Continue
    } finally {
      await storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      await storage.removeItem(STORAGE_KEYS.SELECTED_STORE_ID);
      setToken(null);
      setUser(null);
      setStores([]);
      setSelectedStoreId(null);
      setSubscription(null);
    }
  };

  const selectStore = async (storeId: string) => {
    setSelectedStoreId(storeId);
    await storage.setItem(STORAGE_KEYS.SELECTED_STORE_ID, storeId);
  };

  const refreshUserData = async () => {
    try {
      const currentUserData = await authService.getCurrentUser();
      setUser(currentUserData.user);
      setStores(currentUserData.stores || []);
      setSubscription(currentUserData.subscription || null);

      // If active store was deleted or not set, select first
      if (
        !selectedStoreId ||
        !currentUserData.stores?.some((s: Store) => s.id === selectedStoreId)
      ) {
        if (currentUserData.stores && currentUserData.stores.length > 0) {
          const firstId = currentUserData.stores[0].id;
          setSelectedStoreId(firstId);
          await storage.setItem(STORAGE_KEYS.SELECTED_STORE_ID, firstId);
        } else {
          setSelectedStoreId(null);
        }
      }
    } catch (err) {
      console.warn('[AuthContext] Refresh failed:', err);
    }
  };

  const selectedStore = stores.find((s) => s.id === selectedStoreId) || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        stores,
        selectedStore,
        selectedStoreId,
        subscription,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        selectStore,
        refreshUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

