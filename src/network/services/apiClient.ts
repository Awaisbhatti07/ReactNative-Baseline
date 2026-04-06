import { AxiosRequestConfig } from 'axios';
import FormData from 'form-data';
import { axiosInstance, RequestMetadata } from './axiosInstance';
import type { RequestOptions, MultipartRequestOptions, ApiResponse } from '@/network/types/network.types';
import { AxiosProgressEvent } from 'axios';

function buildQueryParams(
  queryParams?: RequestOptions['queryParams'],
): Record<string, string> | undefined {
  if (!queryParams?.length) return undefined;
  return Object.fromEntries(queryParams.map((q) => [q.name, q.value]));
}

function buildRequestConfig(
  endpoint: string,
  options: RequestOptions,
  extra?: Partial<AxiosRequestConfig>,
): AxiosRequestConfig & { metadata: RequestMetadata } {
  return {
    params: buildQueryParams(options.queryParams),
    signal: options.signal,
    metadata: {
      timeoutPolicy: options.timeoutPolicy ?? 'standard',
      endpointPath: endpoint,
    },
    ...extra,
  };
}

const apiClient = {
  async get<T = unknown>(
    endpoint: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const response = await axiosInstance.get<ApiResponse<T>>(endpoint, buildRequestConfig(endpoint, options));
    return response.data;
  },

  async post<T = unknown>(
    endpoint: string,
    body: Record<string, unknown> = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const response = await axiosInstance.post<ApiResponse<T>>(endpoint, body, buildRequestConfig(endpoint, options));
    return response.data;
  },

  async put<T = unknown>(
    endpoint: string,
    body: Record<string, unknown> = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const response = await axiosInstance.put<ApiResponse<T>>(endpoint, body, buildRequestConfig(endpoint, options));
    return response.data;
  },

  async patch<T = unknown>(
    endpoint: string,
    body: Record<string, unknown> = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const response = await axiosInstance.patch<ApiResponse<T>>(endpoint, body, buildRequestConfig(endpoint, options));
    return response.data;
  },

  async delete<T = unknown>(
    endpoint: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const response = await axiosInstance.delete<ApiResponse<T>>(endpoint, buildRequestConfig(endpoint, options));
    return response.data;
  },

  async multipartPost<T = unknown>(
    endpoint: string,
    options: MultipartRequestOptions,
    onProgress?: (percent: number) => void,
  ): Promise<ApiResponse<T>> {
    const formData = new FormData();

    for (const [key, value] of Object.entries(options.fields)) {
      formData.append(key, String(value));
    }

    for (const file of options.files) {
      formData.append(file.fieldName, {
        uri: file.base64 ? `data:${file.mimeType};base64,${file.base64}` : file.uri,
        name: file.fileName,
        type: file.mimeType,
      } as unknown as Blob);
    }

    const config = buildRequestConfig(endpoint, options, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress
        ? (evt: AxiosProgressEvent) => {
            if (evt.total) onProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        : undefined,
    });

    const response = await axiosInstance.post<ApiResponse<T>>(endpoint, formData, config);
    return response.data;
  },
};

export default apiClient;
