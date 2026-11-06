import { ConfirmDialog } from "@components/ConfirmDialog";
import PROFILE_CONFIG from "./ProfilePage.json";

const DELETE_ACCOUNT_CONFIG = PROFILE_CONFIG.DELETE_ACCOUNT;
const COMMON_CONFIG = PROFILE_CONFIG.COMMON;

interface DeleteAccountModalProps {
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteAccountModal = ({ busy, error, onCancel, onConfirm }: DeleteAccountModalProps) => (
  <ConfirmDialog
    title={DELETE_ACCOUNT_CONFIG.TITLE}
    confirmLabel={DELETE_ACCOUNT_CONFIG.CONFIRM_LABEL}
    cancelLabel={COMMON_CONFIG.CANCEL}
    busyLabel={DELETE_ACCOUNT_CONFIG.BUSY_LABEL}
    busy={busy}
    error={error}
    reserveErrorSpace
    errorPlaceholder={DELETE_ACCOUNT_CONFIG.ERROR}
    onCancel={onCancel}
    onConfirm={onConfirm}
  >
    <p>{DELETE_ACCOUNT_CONFIG.DESCRIPTION}</p>
  </ConfirmDialog>
);