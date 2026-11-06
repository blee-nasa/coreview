import { useRef, type FormEventHandler } from "react";
import { Button } from "@components/Button";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { Notice } from "@components/Notice";
import { TextField } from "@components/TextField";
import { CircleCheck, CircleX } from "lucide-react";
import PROFILE_CONFIG from "../ProfilePage.json";
import "./ChangePasswordModal.css";

const CHANGE_PASSWORD_CONFIG = PROFILE_CONFIG.CHANGE_PASSWORD;
const COMMON_CONFIG = PROFILE_CONFIG.COMMON;
const PASSWORD_FEEDBACK_PLACEHOLDER = [
  CHANGE_PASSWORD_CONFIG.PASSWORD_MISMATCH,
  CHANGE_PASSWORD_CONFIG.CURRENT_PASSWORD_INVALID,
  CHANGE_PASSWORD_CONFIG.PASSWORD_MATCH,
  PROFILE_CONFIG.PAGE.SAVE_ERROR,
].reduce((longest, message) => message.length > longest.length ? message : longest, "");

export interface PasswordFields {
  current_password: string;
  password: string;
  password_confirmation: string;
}

interface ChangePasswordModalProps {
  busy: boolean;
  passwords: PasswordFields;
  error: string | null;
  notice: string | null;
  onPasswordChange: (field: keyof PasswordFields, value: string) => void;
  onPasswordBlur: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
}

export const ChangePasswordModal = ({ busy, passwords, error, notice, onPasswordChange, onPasswordBlur, onSubmit, onCancel }: ChangePasswordModalProps) => {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <ConfirmDialog
      title={CHANGE_PASSWORD_CONFIG.TITLE}
      role="dialog"
      confirmVariant="primary"
      confirmLabel={CHANGE_PASSWORD_CONFIG.TITLE}
      cancelLabel={COMMON_CONFIG.CANCEL}
      busyLabel={COMMON_CONFIG.UPDATING}
      busy={busy}
      confirmDisabled={Object.values(passwords).some((value) => !value.trim())}
      notice={<Notice message={error ?? notice} icon={error ? CircleX : CircleCheck} variant={error ? "error" : "success"} size="medium" />}
      reserveErrorSpace
      errorPlaceholder={PASSWORD_FEEDBACK_PLACEHOLDER}
      onCancel={onCancel}
      onConfirm={() => formRef.current?.requestSubmit()}
    >
      <form className="ChangePasswordModal" ref={formRef} onSubmit={onSubmit}>
        <fieldset className="newPasswordFields" aria-label={CHANGE_PASSWORD_CONFIG.CURRENT_PASSWORD}>
          <legend>{CHANGE_PASSWORD_CONFIG.CURRENT_PASSWORD}</legend>
          <TextField name="current_password" type="password" autoComplete="current-password" value={passwords.current_password} required disabled={busy} onChange={(event) => onPasswordChange("current_password", event.target.value)} />
        </fieldset>
        <fieldset className="newPasswordFields" aria-label={CHANGE_PASSWORD_CONFIG.PASSWORD}>
          <legend>{CHANGE_PASSWORD_CONFIG.PASSWORD}</legend>
          <TextField label={CHANGE_PASSWORD_CONFIG.PASSWORD} name="password" type="password" autoComplete="new-password" value={passwords.password} required disabled={busy} onChange={(event) => onPasswordChange("password", event.target.value)} onBlur={onPasswordBlur} />
          <TextField label={CHANGE_PASSWORD_CONFIG.PASSWORD_CONFIRMATION} name="password_confirmation" type="password" autoComplete="new-password" value={passwords.password_confirmation} required disabled={busy} onChange={(event) => onPasswordChange("password_confirmation", event.target.value)} onBlur={onPasswordBlur} />
        </fieldset>
      </form>
    </ConfirmDialog>
  );
};