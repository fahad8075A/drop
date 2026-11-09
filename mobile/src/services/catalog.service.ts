import apiClient from './api';
import { CreateProductInput, Product } from '../types/product';

export const catalogService = {
  async listProducts(storeId: string, query?: { search?: string; status?: string }): Promise<Product[]> {
    const res = await apiClient.get<{ success: boolean; data: Product[] }>(
      `/catalog/${storeId}/products`,
      { params: query }
    );
    return res.data.data;
  },

  async getProduct(storeId: string, productId: string): Promise<Product> {
    const res = await apiClient.get<{ success: boolean; data: Product }>(
      `/catalog/${storeId}/products/${productId}`
    );
    return res.data.data;
  },

  async createProduct(storeId: string, input: CreateProductInput): Promise<Product> {
    const res = await apiClient.post<{ success: boolean; data: Product }>(
      `/catalog/${storeId}/products`,
      input
    );
    return res.data.data;
  },

  async updateProduct(storeId: string, productId: string, input: Partial<CreateProductInput>): Promise<Product> {
    const res = await apiClient.put<{ success: boolean; data: Product }>(
      `/catalog/${storeId}/products/${productId}`,
      input
    );
    return res.data.data;
  },

  async deleteProduct(storeId: string, productId: string): Promise<void> {
    await apiClient.delete(`/catalog/${storeId}/products/${productId}`);
  },
};

