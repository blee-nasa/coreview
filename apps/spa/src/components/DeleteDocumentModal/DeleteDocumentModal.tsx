import { ConfirmDialog } from "@components/ConfirmDialog";
import DELETE_DOCUMENT_COPY from "./DeleteDocumentModal.json";

export { DELETE_DOCUMENT_COPY };

interface DeleteDocumentModalProps {
  title: string;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteDocumentModal = ({ title, busy, error, onCancel, onConfirm }: DeleteDocumentModalProps) => (
  <ConfirmDialog
    title={DELETE_DOCUMENT_COPY.TITLE}
    confirmLabel={DELETE_DOCUMENT_COPY.CONFIRM_LABEL}
    cancelLabel={DELETE_DOCUMENT_COPY.CANCEL}
    busyLabel={DELETE_DOCUMENT_COPY.BUSY_LABEL}
    busy={busy}
    error={error}
    reserveErrorSpace
    errorPlaceholder={DELETE_DOCUMENT_COPY.ERROR}
    onCancel={onCancel}
    onConfirm={onConfirm}
  >
    <p>{DELETE_DOCUMENT_COPY.DESCRIPTION_PREFIX}<strong>{title}</strong>{DELETE_DOCUMENT_COPY.DESCRIPTION_SUFFIX}</p>
  </ConfirmDialog>
);
