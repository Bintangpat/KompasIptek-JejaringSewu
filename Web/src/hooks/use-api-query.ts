"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "@/lib/api-client";

export interface UseApiQueryOptions<T> {
  enabled?: boolean;
  initialData?: T;
  fallbackData?: T;
  params?: Record<string, any>;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

export interface UseApiQueryResult<T> {
  data: T;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  setData: React.Dispatch<React.SetStateAction<T>>;
}

/**
 * Serializes query parameters deterministically to prevent infinite fetch loops
 * caused by inline object literals ({ ... }) passed as params on each render.
 */
function serializeParams(params?: Record<string, any>): string {
  if (!params) return "";
  try {
    const sortedKeys = Object.keys(params).sort();
    const clean: Record<string, any> = {};
    for (const k of sortedKeys) {
      if (params[k] !== undefined && params[k] !== null) {
        clean[k] = params[k];
      }
    }
    return JSON.stringify(clean);
  } catch {
    return "";
  }
}

export function useApiQuery<T>(
  url: string | null,
  options: UseApiQueryOptions<T> = {}
): UseApiQueryResult<T> {
  const {
    enabled = true,
    initialData,
    fallbackData,
    params,
    onSuccess,
    onError,
  } = options;

  const isHybridMode = process.env.NEXT_PUBLIC_DATA_MODE !== "live";

  // Stabilize volatile references via refs so they never cause useCallback / useEffect re-triggers
  const fallbackDataRef = useRef(fallbackData);
  fallbackDataRef.current = fallbackData;

  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const paramsRef = useRef(params);
  paramsRef.current = params;

  // Compare params by value rather than object reference
  const serializedParams = serializeParams(params);

  // Initialize data with fallbackData in hybrid mode so UI renders initial content cleanly without flicker
  const [data, setData] = useState<T>(
    (initialData ?? (isHybridMode ? fallbackData : undefined)) as T
  );
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(enabled && url));
  const [isError, setIsError] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // Guard against concurrent overlapping fetches
  const isFetchingRef = useRef(false);

  const fetchData = useCallback(async () => {
    if (!url || !enabled) {
      setIsLoading(false);
      return;
    }

    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    setIsLoading(true);
    setIsError(false);
    setError(null);

    try {
      const response = await api.get<T>(url, paramsRef.current);
      const resolvedData =
        response !== null && response !== undefined
          ? (response as T)
          : isHybridMode && fallbackDataRef.current !== undefined
          ? fallbackDataRef.current
          : (response as T);

      setData(resolvedData);
      onSuccessRef.current?.(resolvedData);
    } catch (err: any) {
      setIsError(true);
      setError(err);
      // In hybrid/dev mode, gracefully use fallback fixture to keep UI props locked
      if (isHybridMode && fallbackDataRef.current !== undefined) {
        setData(fallbackDataRef.current);
      }
      onErrorRef.current?.(err);
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  }, [url, enabled, serializedParams, isHybridMode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    isLoading,
    isError,
    error,
    refetch: fetchData,
    setData,
  };
}
