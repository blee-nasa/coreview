import React, {
  createContext,
  createRef,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { Transition, TransitionGroup } from "react-transition-group";
import type { TransitionStatus } from "react-transition-group";

import { Toast, ToastVariant } from "./Toast";

interface ToastOptions {
  requireDismissal?: boolean;
}

interface ToastItem {
  id: number;
  variant: ToastVariant;
  message: React.ReactNode;
  nodeRef: React.RefObject<HTMLDivElement | null>;
}

type AddToast = (
  variant: ToastVariant,
  message: React.ReactNode,
  options?: ToastOptions,
) => void;

interface ToastApi {
  addToast: AddToast;
  clearToasts: () => void;
}

const ToastContext = createContext<ToastApi>({
  addToast: () => {},
  clearToasts: () => {},
});

const AUTO_DISMISS_MS = 5000;
const TRANSITION_MS = 300;

const STACK_STYLE: React.CSSProperties = {
  position: "fixed",
  top: 84,
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: 1080,
  width: "min(90vw, 720px)",
};

const TOAST_BASE_STYLE: React.CSSProperties = {
  transition: `opacity ${TRANSITION_MS}ms ease, transform ${TRANSITION_MS}ms ease`,
  opacity: 0,
  transform: "translateY(-16px)",
};

const TOAST_STATE_STYLES: Partial<
  Record<TransitionStatus, React.CSSProperties>
> = {
  entering: { opacity: 1, transform: "translateY(0)" },
  entered: { opacity: 1, transform: "translateY(0)" },
};

export const ToastProvider = ({ children }: { children?: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const removeToast = (id: number) =>
    setToasts((current) => current.filter((toast) => toast.id !== id));

  const addToast: AddToast = useCallback(
    (variant, message, { requireDismissal = variant === "error" } = {}) => {
      const id = nextId.current++;
      setToasts((current) => [
        ...current,
        { id, variant, message, nodeRef: createRef<HTMLDivElement>() },
      ]);
      if (!requireDismissal) {
        setTimeout(() => removeToast(id), AUTO_DISMISS_MS);
      }
    },
    [],
  );

  const clearToasts = useCallback(() => setToasts([]), []);

  return (
    <ToastContext.Provider value={{ addToast, clearToasts }}>
      {children}
      <TransitionGroup style={STACK_STYLE}>
        {toasts.map(({ id, variant, message, nodeRef }) => (
          <Transition
            key={id}
            nodeRef={nodeRef}
            timeout={TRANSITION_MS}
            onEnter={() => void nodeRef.current?.offsetHeight}
            appear
          >
            {(state) => (
              <div
                ref={nodeRef}
                style={{ ...TOAST_BASE_STYLE, ...TOAST_STATE_STYLES[state] }}
              >
                <Toast
                  variant={variant}
                  message={message}
                  onDismiss={() => removeToast(id)}
                />
              </div>
            )}
          </Transition>
        ))}
      </TransitionGroup>
    </ToastContext.Provider>
  );
};

export const useToasts = () => useContext(ToastContext);
