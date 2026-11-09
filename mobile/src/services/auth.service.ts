import apiClient from './api';
import { AuthResponse, CurrentUserPayload, User } from '../types/auth';

export const authService = {
  async login(credentials: { email: string; password: string }): Promise<AuthResponse> {
    const res = await apiClient.post<{ success: boolean; data: AuthResponse; message?: string }>(
      '/auth/login',
      credentials
    );
    return res.data.data;
  },

  async register(data: { name: string; email: string; password: string }): Promise<AuthResponse> {
    const res = await apiClient.post<{ success: boolean; data: AuthResponse; message?: string }>(
      '/auth/register',
      data
    );
    return res.data.data;
  },

  async getCurrentUser(): Promise<CurrentUserPayload> {
    const res = await apiClient.get<{ success: boolean; data: CurrentUserPayload }>(
      '/auth/me'
    );
    return res.data.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Continue even if server logout endpoint errors
    }
  },
};

