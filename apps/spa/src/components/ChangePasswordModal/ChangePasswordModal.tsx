import { useRef, useState, type FormEvent } from "react";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { Notice } from "@components/Notice";
import { TextField } from "@components/TextField";
import { CircleCheck, OctagonAlert } from "lucide-react";
import { useSessionExpiration } from "@contexts";
import { isUnauthorized, longestText, updateProfile, type Profile } from "@services";
import CHANGE_PASSWORD_COPY from "./ChangePasswordModal.json";
import "./ChangePasswordModal.css";

export { CHANGE_PASSWORD_COPY };

const PASSWORD_FEEDBACK_PLACEHOLDER = longestText(
  CHANGE_PASSWORD_COPY.PASSWORD_MISMATCH,
  CHANGE_PASSWORD_COPY.PASSWORDS_REQUIRED,
  CHANGE_PASSWORD_COPY.CURRENT_PASSWORD_INVALID,
  CHANGE_PASSWORD_COPY.PASSWORD_MATCH,
  CHANGE_PASSWORD_COPY.SAVE_ERROR,
);

interface PasswordFields {
  current_password: string;
  password: string;
  password_confirmation: string;
}

const EMPTY_PASSWORDS: PasswordFields = { current_password: "", password: "", password_confirmation: "" };

interface ChangePasswordModalProps {
  csrfToken: string;
  beforeSave?: () => Promise<void>;
  onSaved: (profile: Profile) => void;
  onCancel: () => void;
}

export const ChangePasswordModal = ({ csrfToken, beforeSave, onSaved, onCancel }: ChangePasswordModalProps) => {
  const formRef = useRef<HTMLFormElement>(null);
  const expireSession = useSessionExpiration();
  const [passwords, setPasswords] = useState<PasswordFields>(EMPTY_PASSWORDS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const showFeedback = (nextError: string | null, nextNotice: string | null = null) => {
    setError(nextError);
    setNotice(nextNotice);
  };

  const changePasswordField = (field: keyof PasswordFields, value: string) => {
    setPasswords((current) => ({ ...current, [field]: value }));
    showFeedback(null);
  };

  const validatePasswordMatch = () => {
    const { password, password_confirmation } = passwords;
    if (!password.trim() || !password_confirmation.trim()) showFeedback(null);
    else if (password !== password_confirmation) showFeedback(CHANGE_PASSWORD_COPY.PASSWORD_MISMATCH);
    else showFeedback(null, CHANGE_PASSWORD_COPY.PASSWORD_MATCH);
  };

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (Object.values(passwords).some((value) => !value.trim())) {
      showFeedback(CHANGE_PASSWORD_COPY.PASSWORDS_REQUIRED);
      return;
    }
    if (passwords.password !== passwords.password_confirmation) {
      showFeedback(CHANGE_PASSWORD_COPY.PASSWORD_MISMATCH);
      return;
    }
    setBusy(true);
    showFeedback(null);
    try {
      await beforeSave?.();
      onSaved(await updateProfile(passwords, csrfToken));
    } catch (failure) {
      if (isUnauthorized(failure)) {
        expireSession();
        return;
      }
      showFeedback(failure instanceof Error && failure.message === CHANGE_PASSWORD_COPY.CURRENT_PASSWORD_INVALID
        ? CHANGE_PASSWORD_COPY.CURRENT_PASSWORD_INVALID
        : CHANGE_PASSWORD_COPY.SAVE_ERROR);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ConfirmDialog
      title={CHANGE_PASSWORD_COPY.TITLE}
      role="dialog"
      confirmVariant="primary"
      confirmLabel={CHANGE_PASSWORD_COPY.TITLE}
      cancelLabel={CHANGE_PASSWORD_COPY.CANCEL}
      busyLabel={CHANGE_PASSWORD_COPY.UPDATING}
      busy={busy}
      notice={<Notice message={error ?? notice} icon={error ? OctagonAlert : CircleCheck} variant={error ? "error" : "success"} />}
      reserveErrorSpace
      errorPlaceholder={PASSWORD_FEEDBACK_PLACEHOLDER}
      onCancel={onCancel}
      onConfirm={() => formRef.current?.requestSubmit()}
    >
      <form className="ChangePasswordModal" ref={formRef} onSubmit={savePassword}>
        <fieldset className="newPasswordFields" aria-label={CHANGE_PASSWORD_COPY.CURRENT_PASSWORD}>
          <legend>{CHANGE_PASSWORD_COPY.CURRENT_PASSWORD}</legend>
          <TextField name="current_password" type="password" autoComplete="current-password" value={passwords.current_password} required disabled={busy} onChange={(event) => changePasswordField("current_password", event.target.value)} />
        </fieldset>
        <fieldset className="newPasswordFields" aria-label={CHANGE_PASSWORD_COPY.PASSWORD}>
          <legend>{CHANGE_PASSWORD_COPY.PASSWORD}</legend>
          <TextField label={CHANGE_PASSWORD_COPY.PASSWORD} name="password" type="password" autoComplete="new-password" value={passwords.password} required disabled={busy} onChange={(event) => changePasswordField("password", event.target.value)} onBlur={validatePasswordMatch} />
          <TextField label={CHANGE_PASSWORD_COPY.PASSWORD_CONFIRMATION} name="password_confirmation" type="password" autoComplete="new-password" value={passwords.password_confirmation} required disabled={busy} onChange={(event) => changePasswordField("password_confirmation", event.target.value)} onBlur={validatePasswordMatch} />
        </fieldset>
      </form>
    </ConfirmDialog>
  );
};