import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@components/Button";
import { isUnauthorized } from "@services";
import { useToasts } from "./ToastProvider/ToastProvider";
import { useSessionExpiration } from "./useSessionExpiration";

export const useLoadFailure = (message: string, retryLabel: string) => {
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const latestExpireSessionRef = useRef(expireSession);
  const [attempt, setAttempt] = useState(0);

  useLayoutEffect(() => {
    latestExpireSessionRef.current = expireSession;
  });

  const reportLoadFailure = useCallback((error: unknown) => {
    if (isUnauthorized(error)) {
      latestExpireSessionRef.current();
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
