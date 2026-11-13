import { ConfirmDialog } from "@components/ConfirmDialog";
import type { DocumentDetail } from "@services";
import DOCUMENT_CONFIG from "./DocumentPage.json";

const COPY = DOCUMENT_CONFIG.APPROVE_DIALOG;

interface ApproveDialogProps {
  action: NonNullable<DocumentDetail["approveAction"]>;
  title: string;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ApproveDialog = ({ action, title, busy, error, onConfirm, onCancel }: ApproveDialogProps) => (
  <ConfirmDialog
    title={COPY.TITLE}
    role="dialog"
    confirmVariant="primary"
    confirmLabel={DOCUMENT_CONFIG.ACTIONS.APPROVE[action]}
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
    <p>{COPY.DESCRIPTIONS[action]}</p>
  </ConfirmDialog>
);
