import { useRef, useEffect } from 'react';
import {
  useQuery,
  useMutation,
  UseQueryOptions,
  UseMutationOptions,
  QueryKey,
} from '@tanstack/react-query';
import { StoreManager } from '@/network/services/storeManager';
import type { RequestOptions, MultipartRequestOptions, ApiResponse } from '@/network/types/network.types';

// ─── useGet ───────────────────────────────────────────────────────────────────

interface UseGetOptions<T> {
  queryKey: QueryKey;
  endpoint: string;
  options?: RequestOptions & { localFileName?: string };
  queryOptions?: Omit<UseQueryOptions<ApiResponse<T>>, 'queryKey' | 'queryFn'>;
}

export function useGet<T = unknown>({ queryKey, endpoint, options, queryOptions }: UseGetOptions<T>) {
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => { abortControllerRef.current?.abort(); };
  }, []);

  const query = useQuery<ApiResponse<T>>({
    queryKey,
    queryFn: ({ signal }) => {
      abortControllerRef.current = new AbortController();
      const mergedOptions = { ...options, signal: signal ?? abortControllerRef.current.signal };
      return StoreManager.get<T>(endpoint, mergedOptions);
    },
    ...queryOptions,
  });

  const cancel = () => { abortControllerRef.current?.abort(); };

  return { ...query, cancel };
}

// ─── usePost ──────────────────────────────────────────────────────────────────

interface UsePostOptions<TData, TBody extends Record<string, unknown>> {
  endpoint: string;
  options?: RequestOptions & { localFileName?: string };
  mutationOptions?: Omit<UseMutationOptions<ApiResponse<TData>, unknown, TBody>, 'mutationFn'>;
}

export function usePost<
  TData = unknown,
  TBody extends Record<string, unknown> = Record<string, unknown>,
>({ endpoint, options, mutationOptions }: UsePostOptions<TData, TBody>) {
  return useMutation<ApiResponse<TData>, unknown, TBody>({
    mutationFn: (body: TBody) => StoreManager.post<TData>(endpoint, body, options),
    ...mutationOptions,
  });
}

// ─── usePatch ─────────────────────────────────────────────────────────────────

interface UsePatchOptions<TData, TBody extends Record<string, unknown>> {
  endpoint: string;
  options?: RequestOptions & { localFileName?: string };
  mutationOptions?: Omit<UseMutationOptions<ApiResponse<TData>, unknown, TBody>, 'mutationFn'>;
}

export function usePatch<
  TData = unknown,
  TBody extends Record<string, unknown> = Record<string, unknown>,
>({ endpoint, options, mutationOptions }: UsePatchOptions<TData, TBody>) {
  return useMutation<ApiResponse<TData>, unknown, TBody>({
    mutationFn: (body: TBody) => StoreManager.patch<TData>(endpoint, body, options),
    ...mutationOptions,
  });
}

// ─── useDelete ────────────────────────────────────────────────────────────────

interface UseDeleteOptions<TData> {
  endpoint: string;
  options?: RequestOptions & { localFileName?: string };
  mutationOptions?: Omit<UseMutationOptions<ApiResponse<TData>, unknown, Record<string, unknown> | void>, 'mutationFn'>;
}

export function useDelete<TData = unknown>({
  endpoint,
  options,
  mutationOptions,
}: UseDeleteOptions<TData>) {
  return useMutation<ApiResponse<TData>, unknown, Record<string, unknown> | void>({
    mutationFn: (body) => StoreManager.post<TData>(endpoint, (body ?? {}) as Record<string, unknown>, options),
    ...mutationOptions,
  });
}

// ─── useMultipartPost ─────────────────────────────────────────────────────────

interface UseMultipartPostOptions<TData> {
  endpoint: string;
  onProgress?: (percent: number) => void;
  mutationOptions?: Omit<
    UseMutationOptions<ApiResponse<TData>, unknown, MultipartRequestOptions & { localFileName?: string }>,
    'mutationFn'
  >;
}

export function useMultipartPost<TData = unknown>({
  endpoint,
  onProgress,
  mutationOptions,
}: UseMultipartPostOptions<TData>) {
  return useMutation<ApiResponse<TData>, unknown, MultipartRequestOptions & { localFileName?: string }>({
    mutationFn: (opts) => StoreManager.multipartPost<TData>(endpoint, opts, onProgress),
    ...mutationOptions,
  });
}
