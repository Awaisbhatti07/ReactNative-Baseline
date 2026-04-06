import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from 'axios';
import AppConfig from '@/network/config/env.config';
import { useSessionStore } from '@/network/store/sessionStore';
import { networkEvents } from '@/network/utils/networkEvents';
import { internetReachability } from '@/network/utils/reachability';
import {
  buildNetworkError,
  buildSessionExpiredError,
} from '@/constants/errorCodes';
import type { ApiResponse } from '@/network/types/network.types';

export interface RequestMetadata {
  timeoutPolicy: 'standard' | 'limited';
  endpointPath: string;
}

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

function onTokenRefreshed(newToken: string) {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
}

function addRefreshSubscriber(callback: (token: string) => void) {
  refreshSubscribers.push(callback);
}

function createAxiosInstance(): AxiosInstance {
  const instance = axios.create({
    baseURL: AppConfig.baseURL,
    timeout: AppConfig.requestTimeout,
    headers: { 'Content-Type': 'application/json' },
  });

  // ─── Request interceptor ─────────────────────────────────────────────────

  instance.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      const isOnline = await internetReachability.isInternetAvailable();
      if (!isOnline) {
        networkEvents.notifyNoInternet();
        return Promise.reject(buildNetworkError(600, 'No internet connection.'));
      }

      const store = useSessionStore.getState();
      const meta = (config as InternalAxiosRequestConfig & { metadata?: RequestMetadata }).metadata;

      if (store.accessToken) {
        config.headers.set('Authorization', `Bearer ${store.accessToken}`);
      }

      config.timeout = meta?.timeoutPolicy === 'limited'
        ? AppConfig.limitedRequestTimeout
        : AppConfig.requestTimeout;

      if (__DEV__ && AppConfig.enableRequestLogging) {
        console.log('\n── REQUEST ──', config.method?.toUpperCase(), config.url);
        if (config.data) console.log('Body:', config.data);
      }

      return config;
    },
    (error: AxiosError) => Promise.reject(error),
  );

  // ─── Response interceptor ────────────────────────────────────────────────

  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      if (__DEV__ && AppConfig.enableRequestLogging) {
        console.log('── RESPONSE ──', response.config.url, response.status);
      }

      const apiResponse: ApiResponse<unknown> = {
        data: response.data,
        httpStatus: response.status,
        headers: response.headers as Record<string, string>,
      };

      response.data = apiResponse;
      return response;
    },

    async (error: AxiosError) => {
      if ((error as unknown as { type?: string }).type !== undefined) {
        return Promise.reject(error);
      }

      if (__DEV__ && AppConfig.enableRequestLogging) {
        console.error('── ERROR ──', error.config?.url, error.response?.status ?? 'no response');
      }

      // Token expired — attempt refresh
      if (error.response?.status === 401) {
        const originalRequest = error.config;
        if (!originalRequest) {
          return Promise.reject(buildSessionExpiredError('Session expired.'));
        }

        if (!isRefreshing) {
          isRefreshing = true;
          const store = useSessionStore.getState();

          if (!store.refreshToken) {
            isRefreshing = false;
            store.logout();
            networkEvents.notifySessionExpired('Session expired.');
            return Promise.reject(buildSessionExpiredError('Session expired.'));
          }

          try {
            const refreshResponse = await axios.post(`${AppConfig.baseURL}/auth/refresh`, {
              refreshToken: store.refreshToken,
              expiresInMins: 60,
            });

            const { accessToken, refreshToken } = refreshResponse.data;
            store.setAccessToken(accessToken);
            store.setRefreshToken(refreshToken);
            isRefreshing = false;
            onTokenRefreshed(accessToken);

            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return instance(originalRequest);
          } catch {
            isRefreshing = false;
            refreshSubscribers = [];
            store.logout();
            networkEvents.notifySessionExpired('Session expired.');
            return Promise.reject(buildSessionExpiredError('Session expired.'));
          }
        }

        // Queue requests while refreshing
        return new Promise((resolve) => {
          addRefreshSubscriber((newToken: string) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            resolve(instance(originalRequest));
          });
        });
      }

      if (error.code === 'ECONNABORTED') {
        return Promise.reject(buildNetworkError(1001, 'Request timed out. Please try again.', error));
      }

      const status = error.response?.status;
      const serverMessage = (error.response?.data as { message?: string })?.message;
      return Promise.reject(buildNetworkError(status, serverMessage, error));
    },
  );

  return instance;
}

export const axiosInstance = createAxiosInstance();
