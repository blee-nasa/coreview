import { ConfirmDialog } from "@components/ConfirmDialog";
import DOCUMENT_CONFIG from "./DocumentPage.json";

const COPY = DOCUMENT_CONFIG.REDACT_DIALOG;

interface RedactDialogProps {
  title: string;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const RedactDialog = ({ title, busy, error, onConfirm, onCancel }: RedactDialogProps) => (
  <ConfirmDialog
    title={COPY.TITLE}
    confirmLabel={COPY.CONFIRM}
    cancelLabel={COPY.CANCEL}
    busyLabel={COPY.BUSY}
    busy={busy}
    error={error}
    reserveErrorSpace
    errorPlaceholder={COPY.ERROR}
    onConfirm={onConfirm}
    onCancel={onCancel}
  >
    <p><strong>{title}</strong></p>
    <p>{COPY.DESCRIPTION}</p>
  </ConfirmDialog>
);
