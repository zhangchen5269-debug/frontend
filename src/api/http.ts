import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { tokenManager } from '@/auth/TokenManager';
import { authSyncManager } from '@/auth/AuthSyncManager';
import { authActionService } from '@/auth/services/authActionService';
import type { ApiErrorResponse, ApiError } from '@/types/api';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
const REQUEST_TIMEOUT = 15000;
const MAX_RETRY_COUNT = 1;

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _retryCount?: number;
}

const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

const extractError = (error: AxiosError<ApiErrorResponse>): ApiError => {
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  
  if (error.message) {
    return {
      code: 'NETWORK_ERROR',
      message: error.message,
    };
  }
  
  return {
    code: 'UNKNOWN_ERROR',
    message: 'An unknown error occurred',
  };
};

axiosInstance.interceptors.request.use(
  async (config: RetryableConfig) => {
    const token = tokenManager.getAccessToken();
    
    if (token && !tokenManager.isExpired()) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (token && tokenManager.isExpiringSoon()) {
      try {
        const newToken = await tokenManager.refresh(() => 
          authActionService.refreshAccessToken()
        );
        config.headers.Authorization = `Bearer ${newToken}`;
      } catch (refreshError) {
        console.warn('[RequestInterceptor] Token refresh failed, proceeding without token');
      }
    }
    
    config.headers['X-Request-ID'] = crypto.randomUUID();
    
    return config;
  },
  (error) => {
    console.error('[RequestInterceptor] Request error:', error);
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const config = error.config as RetryableConfig;
    
    if (!config) {
      return Promise.reject(error);
    }
    
    if (error.response?.status === 401 && !config._retry) {
      config._retry = true;
      config._retryCount = (config._retryCount || 0) + 1;
      
      if (config._retryCount > MAX_RETRY_COUNT) {
        console.error('[ResponseInterceptor] Max retry count exceeded');
        await authActionService.logout();
        return Promise.reject(error);
      }
      
      if (config.url?.includes('/auth/refresh')) {
        console.error('[ResponseInterceptor] Refresh token request failed');
        await authActionService.logout();
        return Promise.reject(error);
      }
      
      if (config.url?.includes('/auth/login') || config.url?.includes('/auth/register')) {
        return Promise.reject(error);
      }
      
      try {
        const newToken = await tokenManager.refresh(() => 
          authActionService.refreshAccessToken()
        );
        
        config.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(config);
      } catch (refreshError) {
        console.error('[ResponseInterceptor] Token refresh failed');
        await authActionService.logout();
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export const createFormData = <T extends Record<string, any>>(data: T): FormData => {
  const formData = new FormData();
  
  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    
    if (value instanceof File) {
      formData.append(key, value);
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (typeof item === 'object') {
          formData.append(`${key}[${index}]`, JSON.stringify(item));
        } else {
          formData.append(`${key}[${index}]`, String(item));
        }
      });
    } else if (typeof value === 'object') {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  });
  
  return formData;
};

export { axiosInstance, extractError };
export default axiosInstance;
