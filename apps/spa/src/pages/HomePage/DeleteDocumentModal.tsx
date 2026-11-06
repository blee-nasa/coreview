import { ConfirmDialog } from "@components/ConfirmDialog";
import HOME_CONFIG from "./HomePage.json";

const DELETE_DOCUMENT_CONFIG = HOME_CONFIG.DELETE_DOCUMENT;

interface DeleteDocumentModalProps {
  title: string;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteDocumentModal = ({ title, busy, error, onCancel, onConfirm }: DeleteDocumentModalProps) => (
  <ConfirmDialog
    title={DELETE_DOCUMENT_CONFIG.TITLE}
    confirmLabel={DELETE_DOCUMENT_CONFIG.CONFIRM_LABEL}
    cancelLabel={DELETE_DOCUMENT_CONFIG.CANCEL}
    busyLabel={DELETE_DOCUMENT_CONFIG.BUSY_LABEL}
    busy={busy}
    error={error}
    reserveErrorSpace
    errorPlaceholder={DELETE_DOCUMENT_CONFIG.ERROR}
    onCancel={onCancel}
    onConfirm={onConfirm}
  >
    <p>{DELETE_DOCUMENT_CONFIG.DESCRIPTION_PREFIX}<strong>{title}</strong>{DELETE_DOCUMENT_CONFIG.DESCRIPTION_SUFFIX}</p>
  </ConfirmDialog>
);
