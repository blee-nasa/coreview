import "./Toast.css";
import { useEffect } from "react";
import { CircleCheck, Info, OctagonAlert, TriangleAlert, X } from "lucide-react";
type ToastVariant = "error" | "warning" | "info" | "success";
const AUTO_DISMISS_MS = 5000;
const DEFAULT_ICONS: Record<ToastVariant, React.ReactNode> = {
  info: <Info aria-hidden />,
  success: <CircleCheck aria-hidden />,
  warning: <TriangleAlert aria-hidden />,
  error: <OctagonAlert aria-hidden />,
};
const PERSISTENT_BY_DEFAULT: Record<ToastVariant, boolean> = {
  info: false,
  success: false,
  warning: true,
  error: true,
};
interface ToastProps {
  variant?: ToastVariant;
  persistent?: boolean;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
  children: React.ReactNode;
}
export const Toast = ({
  variant = "info",
  persistent = PERSISTENT_BY_DEFAULT[variant],
  icon = DEFAULT_ICONS[variant],
  actions,
  onDismiss,
  className,
  children,
}: ToastProps) => {
  useEffect(() => {
    if (persistent || !onDismiss) return;
    const timer = setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [persistent, onDismiss]);
  const classNames = ["Toast", `${variant}`, className ?? ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={classNames} role="alert">
      <span className={"icon"}>{icon}</span>
      <div className="content">{children}</div>
      {actions && <div className="actions">{actions}</div>}
      <button
        type="button"
        className={"close"}
        aria-label="Close"
        title="Close"
        onClick={onDismiss}
      >
        <X aria-hidden />
      </button>
    </div>
  );
};
export { AUTO_DISMISS_MS };
export type { ToastVariant };
