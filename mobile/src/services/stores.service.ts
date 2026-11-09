import apiClient from './api';
import { CreateStoreInput, Store, UpdateStoreInput } from '../types/store';

export const storesService = {
  async listStores(): Promise<Store[]> {
    const res = await apiClient.get<{ success: boolean; data: Store[] }>('/stores');
    return res.data.data;
  },

  async getStore(storeId: string): Promise<Store> {
    const res = await apiClient.get<{ success: boolean; data: Store }>(`/stores/${storeId}`);
    return res.data.data;
  },

  async createStore(input: CreateStoreInput): Promise<Store> {
    const res = await apiClient.post<{ success: boolean; data: Store }>('/stores', input);
    return res.data.data;
  },

  async updateStore(storeId: string, input: UpdateStoreInput): Promise<Store> {
    const res = await apiClient.put<{ success: boolean; data: Store }>(`/stores/${storeId}`, input);
    return res.data.data;
  },

  async publishStore(storeId: string): Promise<Store> {
    const res = await apiClient.post<{ success: boolean; data: Store }>(`/stores/${storeId}/publish`);
    return res.data.data;
  },
};

