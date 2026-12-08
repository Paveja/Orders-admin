'use client';

import { useState } from 'react';
import { ApiError } from './api';

/** Tracks the pending, success and error state of one write to the API. */
export function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [done, setDone] = useState(false);

  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setPending(true);
    setError(null);
    setDone(false);
    try {
      await action();
      setDone(true);
      return true;
    } catch (cause) {
      setError(cause instanceof ApiError ? cause : new ApiError(0, 'Could not reach the server.'));
      return false;
    } finally {
      setPending(false);
    }
  }

  return { run, pending, error, done };
}
