'use client';

import { useState, useEffect, useCallback } from 'react';
import type { AsyncResult } from './types';

/**
 * Hook to load async portal data with lifecycle tracking.
 *
 * Returns the current AsyncResult state plus a manual retry function.
 * The loader is called on mount and when `deps` change.
 */
export function useAsyncData<T>(
  loader: () => Promise<AsyncResult<T>>,
  deps: unknown[] = [],
): AsyncResult<T> & { retry: () => void } {
  const [result, setResult] = useState<AsyncResult<T>>({ status: 'loading' });

  const execute = useCallback(async () => {
    setResult({ status: 'loading' });
    const r = await loader();
    setResult(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    execute();
  }, [execute]);

  return { ...result, retry: execute };
}
