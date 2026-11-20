import { useEffect, useEffectEvent, useId, useRef, type ReactNode, type RefObject } from "react";
import { Button } from "@components/Button";
import { cx } from "@services";
import "./ConfirmDialog.css";

interface ConfirmDialogProps {
  className?: string;
  title: string;
  children: ReactNode;
  decoration?: ReactNode;
  wide?: boolean;
  showCancel?: boolean;
  restoreFocusRef?: RefObject<HTMLElement | null>;
  confirmLabel: string;
  cancelLabel?: string;
  busyLabel?: string;
  confirmVariant?: "primary" | "destructive";
  role?: "dialog" | "alertdialog";
  busy?: boolean;
  confirmDisabled?: boolean;
  error?: string | null;
  notice?: ReactNode;
  reserveErrorSpace?: boolean;
  errorPlaceholder?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog = ({ className, title, children, decoration, wide = false, showCancel = true, restoreFocusRef, confirmLabel, cancelLabel = "Cancel", busyLabel = "Deleting...", confirmVariant = "destructive", role = "alertdialog", busy = false, confirmDisabled = false, error, notice, reserveErrorSpace = false, errorPlaceholder = "", onConfirm, onCancel }: ConfirmDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const restoreFocus = useEffectEvent((previousFocus: Element | null) => {
    const target = previousFocus instanceof HTMLElement && previousFocus !== document.body && previousFocus.isConnected
      ? previousFocus : restoreFocusRef?.current;
    target?.focus();
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>("button")?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      restoreFocus(previousFocus);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!busy && dialog?.open && !dialog.contains(document.activeElement)) {
      dialog.querySelector<HTMLButtonElement>("button")?.focus();
    }
  }, [busy]);

  return (
    <dialog
      ref={dialogRef}
      className={cx("ConfirmDialog", !!decoration && "decorated", wide && "wide", className)}
      role={role}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={busy}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          if (!busy) onCancel();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      {decoration && <div className="decoration" aria-hidden="true">{decoration}</div>}
      <div className="content">
        <h2 id={titleId}>{title}</h2>
        <div id={descriptionId} className="description">{children}</div>
        {reserveErrorSpace ? (
          <div className="feedback">
            <div className="messagePlaceholder" aria-hidden="true">{errorPlaceholder}</div>
            {error && <p className="error" role="alert">{error}</p>}
            {notice}
          </div>
        ) : <>
          {error && <p className="error" role="alert">{error}</p>}
          {notice}
        </>}
        <div className="actions">
          {showCancel && <Button variant="secondary" disabled={busy} onClick={onCancel}>{cancelLabel}</Button>}
          <Button variant={confirmVariant} disabled={busy || confirmDisabled} onClick={onConfirm}>
            {busy ? busyLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
};