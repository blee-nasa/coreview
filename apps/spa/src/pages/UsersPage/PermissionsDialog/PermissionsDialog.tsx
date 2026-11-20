import { useState } from "react";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { Toggle } from "@components/Toggle";
import type { ManagedUser } from "@services";
import USERS_COPY from "../UsersPage.json";
import "./PermissionsDialog.css";

const COPY = USERS_COPY.PERMISSIONS;

const PERMISSIONS = [
  { field: "admin", label: COPY.ADMIN.LABEL, description: COPY.ADMIN.DESCRIPTION, protectsOwnAccess: true },
  { field: "mgmt", label: COPY.MGMT.LABEL, description: COPY.MGMT.DESCRIPTION, protectsOwnAccess: false },
  { field: "active", label: COPY.ACTIVE.LABEL, description: COPY.ACTIVE.DESCRIPTION, protectsOwnAccess: true },
] as const;

export type Permissions = Pick<ManagedUser, (typeof PERMISSIONS)[number]["field"]>;

interface PermissionsDialogProps {
  user: ManagedUser;
  isSelf: boolean;
  busy: boolean;
  error: string | null;
  onSave: (permissions: Permissions) => void;
  onCancel: () => void;
}

export const PermissionsDialog = ({ user, isSelf, busy, error, onSave, onCancel }: PermissionsDialogProps) => {
  const [draft, setDraft] = useState<Permissions>({ admin: user.admin, mgmt: user.mgmt, active: user.active });
  const unchanged = PERMISSIONS.every(({ field }) => draft[field] === user[field]);

  return (
    <ConfirmDialog
      className="PermissionsDialog"
      role="dialog"
      title={COPY.TITLE.replace("{name}", user.name)}
      confirmLabel={COPY.SAVE}
      cancelLabel={COPY.CANCEL}
      busyLabel={COPY.SAVING}
      confirmVariant="primary"
      confirmDisabled={unchanged}
      busy={busy}
      error={error}
      reserveErrorSpace
      errorPlaceholder={COPY.ERROR}
      onCancel={onCancel}
      onConfirm={() => onSave(draft)}
    >
      <ul className="permissions">
        {PERMISSIONS.map(({ field, label, description, protectsOwnAccess }) => {
          const locked = protectsOwnAccess && isSelf && user[field];
          return (
            <li key={field}>
              <Toggle
                checked={draft[field]}
                disabled={busy || locked}
                onChange={(event) => setDraft((current) => ({ ...current, [field]: event.target.checked }))}
              >
                {label}
              </Toggle>
              <p className="hint">{locked ? COPY.OWN_ACCESS_LOCKED : description}</p>
            </li>
          );
        })}
      </ul>
    </ConfirmDialog>
  );
};
