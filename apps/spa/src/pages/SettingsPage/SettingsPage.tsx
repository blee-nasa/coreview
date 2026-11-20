import { useRef, useState } from "react";
import { CircleCheck, KeyRound, LoaderCircle, Rows3, Rows4, TriangleAlert } from "lucide-react";
import { useCompactMode, useSession, useSetSession, useSessionExpiration, useToasts } from "@contexts";
import { errorMessage, isUnauthorized, updateSettings } from "@services";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { CHANGE_PASSWORD_COPY, ChangePasswordModal } from "@components/ChangePasswordModal";
import { MessageSlot } from "@components/MessageSlot";
import { Notice } from "@components/Notice";
import { Toggle } from "@components/Toggle";
import { RedirectCountdown } from "./RedirectCountdown";
import COPY from "./SettingsPage.json";
import "./SettingsPage.css";

export const SettingsPage = () => {
  const user = useSession();
  const setSession = useSetSession();
  const expireSession = useSessionExpiration();
  const { addToast } = useToasts();
  const dismissRedirect = useRef<(() => void) | null>(null);
  const pending = useRef(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [compact, setCompact] = useCompactMode();
  const [changingPassword, setChangingPassword] = useState(false);

  const finishPasswordChange = () => {
    setChangingPassword(false);
    addToast("success", CHANGE_PASSWORD_COPY.PASSWORD_UPDATED);
  };

  const toggleOptOut = async () => {
    if (!user || pending.current) return;
    pending.current = true;
    setSaving(true);
    setSaved(false);
    setError("");
    dismissRedirect.current?.();
    dismissRedirect.current = null;
    try {
      const result = await updateSettings(!user.spaOptOut, user.csrfToken);
      setSession((current) => current?.id === user.id ? { ...current, spaOptOut: result.spaOptOut } : current);
      setSaved(true);
      if (result.spaOptOut) {
        dismissRedirect.current = addToast("success", <RedirectCountdown />, { persistent: true });
      }
    } catch (failure) {
      if (isUnauthorized(failure)) {
        expireSession();
      } else {
        setError(errorMessage(failure, COPY.ERROR));
      }
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="SettingsPage">
      <h1>{COPY.TITLE}</h1>
      <section>
        <h2>{COPY.INTERFACE}</h2>
        <Card className="setting">
          <div className="text">
            <h3>{COPY.VERSION}</h3>
            <p>{COPY.OPT_OUT_HINT}</p>
            <MessageSlot placeholder={COPY.ERROR}>
              {(error || saving || saved) && (
                <Notice
                  message={error || (saving ? COPY.SAVING : COPY.SAVED)}
                  icon={error ? TriangleAlert : saving ? LoaderCircle : CircleCheck}
                  variant={error ? "error" : saving ? "loading" : "success"}
                />
              )}
            </MessageSlot>
          </div>
          <Button variant="secondary" disabled={!user || saving} onClick={toggleOptOut}>
            {user?.spaOptOut ? COPY.OPT_IN : COPY.OPT_OUT}
          </Button>
        </Card>
        <Card className="setting">
          <div className="text">
            <h3>{COPY.COMPACT_MODE}</h3>
            <p>{COPY.COMPACT_MODE_HINT}</p>
          </div>
          <Toggle
            checked={compact}
            onChange={(event) => setCompact(event.target.checked)}
            offIcon={<Rows3 size={16} />}
            onIcon={<Rows4 size={16} />}
            aria-label={COPY.COMPACT_MODE}
          />
        </Card>
      </section>
      <section>
        <h2>{COPY.ACCOUNT}</h2>
        <Card className="setting">
          <div className="text">
            <h3>{COPY.PASSWORD}</h3>
            <p>{COPY.PASSWORD_HINT}</p>
          </div>
          <Button variant="secondary" disabled={!user} onClick={() => setChangingPassword(true)}>
            <KeyRound size={16} aria-hidden="true" />
            {CHANGE_PASSWORD_COPY.TITLE}
          </Button>
        </Card>
      </section>
      {changingPassword && user && (
        <ChangePasswordModal
          csrfToken={user.csrfToken}
          onSaved={finishPasswordChange}
          onCancel={() => setChangingPassword(false)}
        />
      )}
    </div>
  );
};