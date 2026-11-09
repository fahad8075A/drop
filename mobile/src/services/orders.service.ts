import apiClient from './api';
import { Order } from '../types/order';

export const ordersService = {
  async listOrders(storeId: string): Promise<Order[]> {
    const res = await apiClient.get<{ success: boolean; data: Order[] }>(
      `/orders/${storeId}/orders`
    );
    return res.data.data;
  },

  async getOrder(storeId: string, orderId: string): Promise<Order> {
    const res = await apiClient.get<{ success: boolean; data: Order }>(
      `/orders/${storeId}/orders/${orderId}`
    );
    return res.data.data;
  },

  async fulfillOrder(storeId: string, orderId: string): Promise<any> {
    const res = await apiClient.post<{ success: boolean; data: any }>(
      `/orders/${storeId}/orders/${orderId}/fulfill`
    );
    return res.data.data;
  },

  async updateOrderStatus(storeId: string, orderId: string, status: string): Promise<Order> {
    const res = await apiClient.put<{ success: boolean; data: Order }>(
      `/orders/${storeId}/orders/${orderId}/status`,
      { status }
    );
    return res.data.data;
  },
};

