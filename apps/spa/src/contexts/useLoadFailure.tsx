import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@components/Button";
import { isUnauthorized } from "@services";
import { useToasts } from "./ToastProvider/ToastProvider";
import { useSessionExpiration } from "./useSessionExpiration";

/** Expires the session on 401; otherwise shows a persistent retry toast whose action increments `attempt`. */
export const useLoadFailure = (message: string, retryLabel: string) => {
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  // expireSession changes with the URL; a ref keeps reportLoadFailure stable so fetch effects don't restart.
  const expireSessionRef = useRef(expireSession);
  const [attempt, setAttempt] = useState(0);

  useLayoutEffect(() => {
    expireSessionRef.current = expireSession;
  });

  const reportLoadFailure = useCallback((error: unknown) => {
    if (isUnauthorized(error)) {
      expireSessionRef.current();
      return undefined;
    }
    const dismiss = addToast("error", message, {
      persistent: true,
      actions: (
        <Button variant="secondary" onClick={() => {
          dismiss();
          setAttempt((current) => current + 1);
        }}>
          <RotateCcw size={16} aria-hidden="true" />
          {retryLabel}
        </Button>
      ),
    });
    return dismiss;
  }, [addToast, message, retryLabel]);

  return { attempt, reportLoadFailure };
};
