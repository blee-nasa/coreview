import "./ToastProvider.css";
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
import { Toast } from "@components/Toast";
import type { ToastVariant } from "@components/Toast";
import { cx } from "@services";
const TRANSITION_MS = 300;
interface ToastOptions {
  persistent?: boolean;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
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
  ) => () => void;
  clearToasts: () => void;
}
const ToastContext = createContext<ToastApi>({
  addToast: () => () => { },
  clearToasts: () => { },
});
const STATE_CLASSES: Partial<Record<TransitionStatus, string>> = {
  entering: "visible",
  entered: "visible",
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
      return () => removeToast(id);
    },
    [removeToast],
  );
  const clearToasts = useCallback(() => setToasts([]), []);
  const api = useMemo(
    () => ({ addToast, clearToasts }),
    [addToast, clearToasts],
  );
  return (
    <ToastContext.Provider value={api}>
      {children}
      <TransitionGroup component="div" className="ToastProvider">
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
                className={cx("item", STATE_CLASSES[state])}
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
export const useToasts = () => {
  return useContext(ToastContext);
};
export { TRANSITION_MS };
