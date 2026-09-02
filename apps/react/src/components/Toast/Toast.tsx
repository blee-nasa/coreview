import React from "react";
import { ReactComponent } from "../ReactComponent";

export type ToastVariant = "info" | "error" | "success" | "warning";

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  info: "alert-info",
  error: "alert-danger",
  success: "alert-success",
  warning: "alert-warning",
};

interface ToastProps {
  variant?: ToastVariant;
  message?: React.ReactNode;
  onDismiss?: () => void;
}

export const Toast = ({
  variant = "info",
  message = "",
  onDismiss = () => {},
}: ToastProps) => (
  <ReactComponent>
    <div
      className={`alert ${VARIANT_CLASSES[variant]} alert-dismissible shadow-sm`}
      role="alert"
      onClick={onDismiss}
    >
      {message}
      <button
        type="button"
        className="btn-close"
        aria-label="Close"
        onClick={onDismiss}
      />
    </div>
  </ReactComponent>
);
