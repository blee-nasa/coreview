import { useEffect } from "react";
import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";

type ToastVariant = "error" | "warning" | "info" | "success";

const AUTO_DISMISS_MS = 5000;

const DEFAULT_ICONS: Record<ToastVariant, React.ReactNode> = {
  info: <Info aria-hidden />,
  success: <CircleCheck aria-hidden />,
  warning: <TriangleAlert aria-hidden />,
  error: <CircleX aria-hidden />,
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
  onDismiss?: () => void;
  className?: string;
  children: React.ReactNode;
}

export const Toast = ({
  variant = "info",
  persistent = PERSISTENT_BY_DEFAULT[variant],
  icon = DEFAULT_ICONS[variant],
  onDismiss,
  className,
  children,
}: ToastProps) => {
  useEffect(() => {
    if (persistent || !onDismiss) return;
    const timer = setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [persistent, onDismiss]);

  const classNames = [classes.toast, classes[variant], className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classNames} role="alert">
      <span className={classes.icon}>{icon}</span>
      <div className="grow">{children}</div>
      <button
        type="button"
        className={classes.close}
        aria-label="Close"
        onClick={onDismiss}
      >
        <X aria-hidden />
      </button>
    </div>
  );
};

const classes = {
  toast: [
    "flex",
    "items-center",
    "gap-3",
    "px-4",
    "py-3",
    "rounded",
    "border",
    "shadow-sm",
    "text-base",
  ].join(" "),
  icon: ["shrink-0", "[&>svg]:size-5"].join(" "),
  close: [
    "shrink-0",
    "cursor-pointer",
    "opacity-60",
    "hover:opacity-100",
    "[&>svg]:size-4",
  ].join(" "),
  info: ["bg-primary-alt-lightest", "border-primary", "text-primary-darker"].join(" "),
  success: ["bg-green-lightest", "border-green", "text-green"].join(" "),
  warning: ["bg-gold-lightest", "border-gold", "text-gray-dark"].join(" "),
  error: ["bg-secondary-lightest", "border-secondary", "text-secondary-darkest"].join(" "),
};

export { AUTO_DISMISS_MS };
export type { ToastVariant };
