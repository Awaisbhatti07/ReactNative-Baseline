/**
 * storeManager.ts
 * Single entry point for all API calls in the app.
 *
 * Routes requests to either the real API (dataMode = 'remote') or a local
 * JSON mock file (dataMode = 'local'). Switching modes requires one line change
 * in setDataMode() — no feature code needs to be touched.
 *
 * To add a new mock:
 *   1. Add YourFeature.json to src/network/mocks/
 *   2. Register it in MockRegistry below (static require — Metro limitation)
 *   3. Pass localFileName: 'YourFeature' in your StoreManager call
 */

import apiClient from './apiClient';
import type { RequestOptions, MultipartRequestOptions, ApiResponse } from '@/network/types/network.types';
import { DATA_MODE, type DataMode } from '@/constants/constants';

let currentDataMode: DataMode = DATA_MODE.remote;

// All mocks must use static require() — Metro cannot resolve dynamic require paths.
const MockRegistry: Record<string, unknown> = {
  LoginJSON: require('@/network/mocks/LoginJson.json'),
  // ContractsJSON: require('@/network/mocks/ContractsJSON.json'),
};

/**
 * Wraps a registered mock in an ApiResponse shape with a 1 s delay
 * to simulate realistic network latency during local development.
 */
function loadLocalMock<T>(fileName: string): Promise<ApiResponse<T>> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const data = MockRegistry[fileName];
      if (data !== undefined) {
        resolve({
          data:         data as T,
          message:      'Mock response loaded successfully.',
          localizedKey: '',
          statusCode:   200,
          httpStatus:   200,
          headers:      {},
        });
      } else {
        reject(new Error(`[StoreManager] Mock not found: "${fileName}". Register it in MockRegistry.`));
      }
    }, 1000);
  });
}

export const StoreManager = {

  get dataMode(): DataMode {
    return currentDataMode;
  },

  /** Switch between remote API and local mock mode. Call once at app startup. */
  setDataMode(mode: DataMode): void {
    currentDataMode = mode;
    if (__DEV__) console.log(`[StoreManager] Data mode → ${mode}`);
  },

  async get<T = unknown>(
    endpoint: string,
    options: RequestOptions & { localFileName?: string } = {},
  ): Promise<ApiResponse<T>> {
    if (currentDataMode === DATA_MODE.local) {
      return loadLocalMock<T>(options.localFileName ?? endpoint.replace(/\//g, '_'));
    }
    return apiClient.get<T>(endpoint, options);
  },

  async post<T = unknown>(
    endpoint: string,
    body: Record<string, unknown> = {},
    options: RequestOptions & { localFileName?: string } = {},
  ): Promise<ApiResponse<T>> {
    if (currentDataMode === DATA_MODE.local) {
      return loadLocalMock<T>(options.localFileName ?? endpoint.replace(/\//g, '_'));
    }
    return apiClient.post<T>(endpoint, body, options);
  },

  /** File uploads fall through to the real API in local mode unless localFileName is provided. */
  async multipartPost<T = unknown>(
    endpoint: string,
    options: MultipartRequestOptions & { localFileName?: string },
    onProgress?: (percent: number) => void,
  ): Promise<ApiResponse<T>> {
    if (currentDataMode === DATA_MODE.local && options.localFileName) {
      return loadLocalMock<T>(options.localFileName);
    }
    return apiClient.multipartPost<T>(endpoint, options, onProgress);
  },

  async getSignalR<T = unknown>(
    endpoint: string,
    options: RequestOptions & { localFileName?: string } = {},
  ): Promise<ApiResponse<T>> {
    if (currentDataMode === DATA_MODE.local) {
      return loadLocalMock<T>(options.localFileName ?? endpoint.replace(/\//g, '_'));
    }
    return apiClient.getSignalR<T>(endpoint, options);
  },
};

