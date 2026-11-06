import { ConfirmDialog } from "@components/ConfirmDialog";
import NEW_DOCUMENT_CONFIG from "./NewDocumentPage.json";

const COPY = NEW_DOCUMENT_CONFIG.CLEAR_DIALOG;

interface ClearFormDialogProps {
  onCancel: () => void;
  onConfirm: () => void;
}

export const ClearFormDialog = ({ onCancel, onConfirm }: ClearFormDialogProps) => (
  <ConfirmDialog
    title={COPY.TITLE}
    confirmLabel={COPY.CONFIRM}
    cancelLabel={COPY.CANCEL}
    onCancel={onCancel}
    onConfirm={onConfirm}
  >
    <p>{COPY.DESCRIPTION}</p>
  </ConfirmDialog>
);
