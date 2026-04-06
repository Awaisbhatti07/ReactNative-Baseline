import apiClient from './apiClient';
import type { RequestOptions, MultipartRequestOptions, ApiResponse } from '@/network/types/network.types';
import { DATA_MODE, type DataMode } from '@/constants/constants';

let currentDataMode: DataMode = DATA_MODE.remote;

const MockRegistry: Record<string, unknown> = {};

function loadLocalMock<T>(fileName: string): Promise<ApiResponse<T>> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const data = MockRegistry[fileName];
      if (data !== undefined) {
        resolve({ data: data as T, httpStatus: 200, headers: {} });
      } else {
        reject(new Error(`[StoreManager] Mock not found: "${fileName}".`));
      }
    }, 1000);
  });
}

export const StoreManager = {
  get dataMode(): DataMode {
    return currentDataMode;
  },

  setDataMode(mode: DataMode): void {
    currentDataMode = mode;
    if (__DEV__) console.log(`[StoreManager] Data mode → ${mode}`);
  },

  async get<T = unknown>(
    endpoint: string,
    options: RequestOptions & { localFileName?: string } = {},
  ): Promise<ApiResponse<T>> {
    if (currentDataMode === DATA_MODE.local) {
      return loadLocalMock<T>(options.localFileName ?? endpoint);
    }
    return apiClient.get<T>(endpoint, options);
  },

  async post<T = unknown>(
    endpoint: string,
    body: Record<string, unknown> = {},
    options: RequestOptions & { localFileName?: string } = {},
  ): Promise<ApiResponse<T>> {
    if (currentDataMode === DATA_MODE.local) {
      return loadLocalMock<T>(options.localFileName ?? endpoint);
    }
    return apiClient.post<T>(endpoint, body, options);
  },

  async put<T = unknown>(
    endpoint: string,
    body: Record<string, unknown> = {},
    options: RequestOptions & { localFileName?: string } = {},
  ): Promise<ApiResponse<T>> {
    if (currentDataMode === DATA_MODE.local) {
      return loadLocalMock<T>(options.localFileName ?? endpoint);
    }
    return apiClient.put<T>(endpoint, body, options);
  },

  async patch<T = unknown>(
    endpoint: string,
    body: Record<string, unknown> = {},
    options: RequestOptions & { localFileName?: string } = {},
  ): Promise<ApiResponse<T>> {
    if (currentDataMode === DATA_MODE.local) {
      return loadLocalMock<T>(options.localFileName ?? endpoint);
    }
    return apiClient.patch<T>(endpoint, body, options);
  },

  async delete<T = unknown>(
    endpoint: string,
    options: RequestOptions & { localFileName?: string } = {},
  ): Promise<ApiResponse<T>> {
    if (currentDataMode === DATA_MODE.local) {
      return loadLocalMock<T>(options.localFileName ?? endpoint);
    }
    return apiClient.delete<T>(endpoint, options);
  },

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
};
