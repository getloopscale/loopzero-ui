import { useCallback, useEffect, useRef, useState } from "react";

export interface AsyncAction {
  pending: boolean;
  /** Message of the last failure, until the next run or `clear`. */
  error: string | undefined;
  /** Resolves to whether the action succeeded. A run asked for while another is pending is dropped. */
  run: (action: () => unknown) => Promise<boolean>;
  clear: () => void;
}

/** Runs a callback that may return a promise, and keeps whether it is pending and how it failed. */
export function useAsyncAction(): AsyncAction {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async (action: () => unknown) => {
    if (busy.current) return false;
    busy.current = true;
    setPending(true);
    setError(undefined);
    try {
      await action();
      return true;
    } catch (cause) {
      if (mounted.current) setError(cause instanceof Error ? cause.message : String(cause));
      return false;
    } finally {
      busy.current = false;
      if (mounted.current) setPending(false);
    }
  }, []);

  const clear = useCallback(() => setError(undefined), []);
  return { pending, error, run, clear };
}
