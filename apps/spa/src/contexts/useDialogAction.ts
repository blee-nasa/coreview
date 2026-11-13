import { useCallback, useState } from "react";
import { isUnauthorized } from "@services";
import { useSessionExpiration } from "./useSessionExpiration";

/**
 * Tracks a confirm dialog's target, pending state, and inline error around an async action.
 * The dialog closes on success, stays open with the error for retry on failure, and expires the session on 401.
 */
export const useDialogAction = <T = true,>(fallbackError: string) => {
  const expireSession = useSessionExpiration();
  const [target, setTarget] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const open = useCallback((value: T) => {
    setError(null);
    setTarget(value);
  }, []);

  const close = useCallback(() => setTarget(null), []);

  const run = async (action: (target: T) => Promise<void>) => {
    if (target === null || busy) return;
    setBusy(true);
    setError(null);
    try {
      await action(target);
      setTarget(null);
    } catch (failure) {
      if (isUnauthorized(failure)) {
        expireSession();
      } else {
        setError(failure instanceof Error && failure.message ? failure.message : fallbackError);
      }
    } finally {
      setBusy(false);
    }
  };

  return { target, busy, error, open, close, run };
};
