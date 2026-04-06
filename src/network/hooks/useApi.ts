/**
 * useApi.ts
 * React Query hooks for making API calls inside React components.
 *
 * useGet           — fetch data (cached, read-only, refetches when queryKey changes)
 * usePost          — send data / trigger an action (not cached, call mutate() manually)
 * usePatch         — partial updates (same as usePost, semantically distinct)
 * useDelete        — delete a resource (no body, uses URL identifier)
 * useMultipartPost — file upload (same as usePost with onProgress support)
 *
 * All hooks route through StoreManager so they work in both 'remote' and 'local' mode.
 * For most features, create a dedicated hook in your feature's hooks/ folder
 * (e.g. useLogin.ts) that wraps one of these with the correct endpoint and types.
 *
 * Request cancellation:
 *   useGet returns a `cancel()` function alongside the standard React Query result.
 *   Call it to abort in-flight requests (e.g. when the user navigates away).
 *   React Query already cancels queries when a component unmounts — cancel() is
 *   for cases where you need explicit per-call control.
 */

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
  /**
   * Unique cache key. React Query refetches whenever any value in this array changes.
   * Include all IDs and filters the result depends on.
   * e.g. ['contract', contractId] or ['contracts', { status: 'open' }]
   */
  queryKey: QueryKey;
  endpoint: string;
  options?: RequestOptions & { localFileName?: string };
  queryOptions?: Omit<UseQueryOptions<ApiResponse<T>>, 'queryKey' | 'queryFn'>;
}

export function useGet<T = unknown>({ queryKey, endpoint, options, queryOptions }: UseGetOptions<T>) {
  // AbortController lets callers cancel in-flight requests explicitly.
  const abortControllerRef = useRef<AbortController | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const query = useQuery<ApiResponse<T>>({
    queryKey,
    queryFn: ({ signal }) => {
      // React Query passes its own signal; we also track it for manual cancellation.
      abortControllerRef.current = new AbortController();
      const mergedOptions = { ...options, signal: signal ?? abortControllerRef.current.signal };
      return StoreManager.get<T>(endpoint, mergedOptions);
    },
    ...queryOptions,
  });

  /** Abort the current in-flight request. Subsequent refetches are not affected. */
  const cancel = () => {
    abortControllerRef.current?.abort();
  };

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

/**
 * Mutation hook for partial updates (PATCH semantics).
 * Routes through StoreManager.post() since most REST APIs in this project use
 * POST for mutations. Switch to StoreManager.patch() when a dedicated PATCH
 * method is added.
 */
export function usePatch<
  TData = unknown,
  TBody extends Record<string, unknown> = Record<string, unknown>,
>({ endpoint, options, mutationOptions }: UsePatchOptions<TData, TBody>) {
  return useMutation<ApiResponse<TData>, unknown, TBody>({
    mutationFn: (body: TBody) => StoreManager.post<TData>(endpoint, body, options),
    ...mutationOptions,
  });
}

// ─── useDelete ────────────────────────────────────────────────────────────────

interface UseDeleteOptions<TData> {
  endpoint: string;
  options?: RequestOptions & { localFileName?: string };
  mutationOptions?: Omit<UseMutationOptions<ApiResponse<TData>, unknown, Record<string, unknown> | void>, 'mutationFn'>;
}

/**
 * Mutation hook for delete operations.
 * Passes an empty body by default. Include identifiers in the endpoint or options.queryParams.
 */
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
  /** Receives 0–100 as the upload progresses — use to drive a progress bar. */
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
    mutationFn: (options) => StoreManager.multipartPost<TData>(endpoint, options, onProgress),
    ...mutationOptions,
  });
}

