import apiClient from './api';
import { Plan, Subscription } from '../types/subscription';

export const subscriptionsService = {
  async listPlans(): Promise<Plan[]> {
    const res = await apiClient.get<{ success: boolean; data: Plan[] }>('/subscriptions/plans');
    return res.data.data;
  },

  async getCurrentSubscription(): Promise<{ subscription: Subscription | null; plan: Plan | null }> {
    const res = await apiClient.get<{
      success: boolean;
      data: { subscription: Subscription | null; plan: Plan | null };
    }>('/subscriptions/current');
    return res.data.data;
  },

  async createCheckout(planCode: string): Promise<any> {
    const res = await apiClient.post<{ success: boolean; data: any }>('/subscriptions/checkout', {
      planCode,
    });
    return res.data.data;
  },

  async verifyPayment(payload: {
    planCode: string;
    razorpay_payment_id: string;
    razorpay_order_id?: string;
    razorpay_signature?: string;
  }): Promise<any> {
    const res = await apiClient.post<{ success: boolean; data: any }>(
      '/subscriptions/verify-payment',
      payload
    );
    return res.data.data;
  },
};

