import {
  createContext,
  createRef,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Transition, TransitionGroup } from "react-transition-group";
import type { TransitionStatus } from "react-transition-group";

import { Toast } from "@components/toast";
import type { ToastVariant } from "@components/toast";

const TRANSITION_MS = 300;

interface ToastOptions {
  persistent?: boolean;
  icon?: React.ReactNode;
}

interface ToastItem extends ToastOptions {
  id: number;
  variant: ToastVariant;
  message: React.ReactNode;
  nodeRef: React.RefObject<HTMLDivElement | null>;
}

interface ToastApi {
  addToast: (
    variant: ToastVariant,
    message: React.ReactNode,
    options?: ToastOptions,
  ) => void;
  clearToasts: () => void;
}

const ToastContext = createContext<ToastApi>({
  addToast: () => {},
  clearToasts: () => {},
});

const STATE_CLASSES: Partial<Record<TransitionStatus, string>> = {
  entering: "opacity-100 translate-y-0",
  entered: "opacity-100 translate-y-0",
};

export const ToastProvider = ({ children }: { children?: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const removeToast = useCallback(
    (id: number) =>
      setToasts((current) => current.filter((toast) => toast.id !== id)),
    [],
  );

  const addToast = useCallback<ToastApi["addToast"]>(
    (variant, message, options = {}) => {
      const id = nextId.current++;
      setToasts((current) => [
        ...current,
        {
          id,
          variant,
          message,
          nodeRef: createRef<HTMLDivElement>(),
          ...options,
        },
      ]);
    },
    [],
  );

  const clearToasts = useCallback(() => setToasts([]), []);

  const api = useMemo(
    () => ({ addToast, clearToasts }),
    [addToast, clearToasts],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <TransitionGroup component="div" className={classes.stack}>
        {toasts.map(({ id, nodeRef, message, ...toastProps }) => (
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
                className={[classes.item, STATE_CLASSES[state] ?? ""].join(" ")}
              >
                <ToastEntry {...toastProps} id={id} onRemove={removeToast}>
                  {message}
                </ToastEntry>
              </div>
            )}
          </Transition>
        ))}
      </TransitionGroup>
    </ToastContext.Provider>
  );
};

interface ToastEntryProps extends ToastOptions {
  id: number;
  variant: ToastVariant;
  onRemove: (id: number) => void;
  children: React.ReactNode;
}

const ToastEntry = ({ id, onRemove, children, ...props }: ToastEntryProps) => {
  const onDismiss = useCallback(() => onRemove(id), [id, onRemove]);
  return (
    <Toast {...props} onDismiss={onDismiss}>
      {children}
    </Toast>
  );
};

export function useToasts() {
  return useContext(ToastContext);
}

const classes = {
  stack: [
    "fixed",
    "top-20",
    "left-1/2",
    "-translate-x-1/2",
    "z-(--z-toast)",
    "flex",
    "flex-col",
    "gap-2",
    "w-[min(90vw,45rem)]",
  ].join(" "),
  item: [
    "transition-[opacity,transform]",
    "duration-300",
    "ease-out",
    "opacity-0",
    "-translate-y-4",
  ].join(" "),
};

export { TRANSITION_MS };
