/**
 * apiClient.ts
 * Public HTTP interface for the network layer.
 *
 * In feature code, always call StoreManager — it adds mock support on top of this.
 * Only use apiClient directly when you need to bypass mock mode entirely.
 *
 * Every method builds the full URL (baseURL + servicePath + endpoint),
 * stamps RequestMetadata onto the Axios config for the interceptor, and
 * delegates to axiosInstance which handles auth headers, error normalisation,
 * and envelope unwrapping.
 *
 * To add a new API call: add the path to endpoints.ts, create a service function
 * in your feature's services/ folder, and call StoreManager from there.
 */

import { AxiosRequestConfig, AxiosProgressEvent } from 'axios';
import FormData from 'form-data';
import { axiosInstance, RequestMetadata } from './axiosInstance';
import { useSessionStore } from '@/network/store/sessionStore';
import AppConfig from '@/network/config/env.config';
import type { RequestOptions, MultipartRequestOptions, ApiResponse } from '@/network/types/network.types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Builds: baseURL + servicePath + endpoint, normalising slashes between each segment. */
function buildURL(endpoint: string, useSignalR = false): string {
  const store = useSessionStore.getState();
  const base  = useSignalR ? AppConfig.signalRBaseURL : (store.baseURL ?? AppConfig.baseURL);
  const cleanBase     = base.replace(/\/$/, '');
  const cleanService  = AppConfig.servicePath.replace(/^\//, '').replace(/\/$/, '');
  const cleanEndpoint = endpoint.replace(/^\//, '');
  return `${cleanBase}/${cleanService}/${cleanEndpoint}`;
}

/** Converts QueryParam[] into a plain object so Axios appends them as ?key=value. */
function buildQueryParams(
  queryParams?: RequestOptions['queryParams'],
): Record<string, string> | undefined {
  if (!queryParams?.length) return undefined;
  return Object.fromEntries(queryParams.map((q) => [q.name, q.value]));
}

/** Builds the Axios config and attaches RequestMetadata for the request interceptor. */
function buildRequestConfig(
  endpoint: string,
  options: RequestOptions,
  extra?: Partial<AxiosRequestConfig>,
): AxiosRequestConfig & { metadata: RequestMetadata } {
  return {
    params:   buildQueryParams(options.queryParams),
    signal:   options.signal,
    metadata: {
      timeoutPolicy: options.timeoutPolicy ?? 'standard',
      endpointPath:  endpoint,
    },
    ...extra,
  };
}

// ─── Public methods ───────────────────────────────────────────────────────────

const apiClient = {

  /** Fetch data without changing server state. Pass queryParams for ?key=value filtering. */
  async get<T = unknown>(
    endpoint: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const url      = buildURL(endpoint, options.useSignalRBaseURL);
    const response = await axiosInstance.get<ApiResponse<T>>(url, buildRequestConfig(endpoint, options));
    return response.data;
  },

  /** Send data to the server — create, update, or trigger an action. */
  async post<T = unknown>(
    endpoint: string,
    body: Record<string, unknown> = {},
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    const url      = buildURL(endpoint, options.useSignalRBaseURL);
    const response = await axiosInstance.post<ApiResponse<T>>(url, body, buildRequestConfig(endpoint, options));
    return response.data;
  },

  /** GET using the SignalR base URL — for real-time and live-feed endpoints. */
  async getSignalR<T = unknown>(
    endpoint: string,
    options: RequestOptions = {},
  ): Promise<ApiResponse<T>> {
    return apiClient.get<T>(endpoint, { ...options, useSignalRBaseURL: true });
  },

  /**
   * Multipart POST for file uploads (images, PDFs, etc.).
   * Text fields are appended before files — required by most server-side parsers.
   * Files accept either a device URI (from an image picker) or a base64 string.
   * onProgress receives 0–100 as the upload progresses — use it to drive a progress bar.
   */
  async multipartPost<T = unknown>(
    endpoint: string,
    options: MultipartRequestOptions,
    onProgress?: (percent: number) => void,
  ): Promise<ApiResponse<T>> {
    const url      = buildURL(endpoint);
    const formData = new FormData();

    // Text fields must be appended before file attachments.
    for (const [key, value] of Object.entries(options.fields)) {
      formData.append(key, String(value));
    }

    // Support device URI (from image picker) or base64-encoded content.
    for (const file of options.files) {
      formData.append(file.fieldName, {
        uri:  file.base64 ? `data:${file.mimeType};base64,${file.base64}` : file.uri,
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

    const response = await axiosInstance.post<ApiResponse<T>>(url, formData, config);
    return response.data;
  },
};

export default apiClient;

