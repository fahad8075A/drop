import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getApiBaseUrl } from '../config/api';
import { storage, STORAGE_KEYS } from './storage';

// Callback hook for 401 Unauthorized handling in AuthContext
type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): void {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor: inject Base URL, Bearer Token, and Tenant Store ID
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Dynamically set Base URL from environment variable or persisted preference
    const baseUrl = await getApiBaseUrl();
    config.baseURL = baseUrl;

    // Attach Bearer token if present
    const token = await storage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Attach Tenant Store ID header
    const selectedStoreId = await storage.getItem(STORAGE_KEYS.SELECTED_STORE_ID);
    if (selectedStoreId && !config.headers['X-Store-Id']) {
      config.headers['X-Store-Id'] = selectedStoreId;
    }

    // Safe development logging (sensitive headers and payloads masked)
    if (__DEV__) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${baseUrl}${config.url}`);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: error normalization and 401 session handling
apiClient.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      console.log(`[API Response] ${response.status} from ${response.config.url}`);
    }
    return response;
  },
  async (error: AxiosError<any>) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    if (__DEV__) {
      console.warn(`[API Error] Status ${status} on ${url}:`, error.response?.data || error.message);
    }

    // Handle 401 Unauthorized (session expired or invalid token)
    if (status === 401) {
      // Avoid infinite loop if the unauthorized call was already a login attempt
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        await storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        if (unauthorizedHandler) {
          unauthorizedHandler();
        }
      }
    }

    // Format descriptive error message from Express backend response
    let errorMessage = 'An unexpected error occurred. Please try again.';

    if (error.response?.data) {
      const data = error.response.data;
      if (typeof data.message === 'string' && data.message.length > 0) {
        errorMessage = data.message;
      } else if (data.error?.details) {
        // Zod validation error array or object
        if (Array.isArray(data.error.details)) {
          errorMessage = data.error.details.map((d: any) => d.message || d).join(', ');
        } else if (typeof data.error.details === 'string') {
          errorMessage = data.error.details;
        }
      } else if (data.error?.code) {
        errorMessage = `Request error: ${data.error.code}`;
      }
    } else if (error.message) {
      if (error.message.includes('Network Error')) {
        errorMessage =
          'Unable to reach DropPilot API. Please verify internet connection or backend server status.';
      } else if (error.message.includes('timeout')) {
        errorMessage = 'Connection timed out. The server took too long to respond.';
      } else {
        errorMessage = error.message;
      }
    }

    return Promise.reject(new Error(errorMessage));
  }
);

export default apiClient;
