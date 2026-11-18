import { useCallback, useState } from "react";
import { errorMessage, isUnauthorized } from "@services";
import { useSessionExpiration } from "./useSessionExpiration";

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
        setError(errorMessage(failure, fallbackError));
      }
    } finally {
      setBusy(false);
    }
  };

  return { target, busy, error, open, close, run };
};
