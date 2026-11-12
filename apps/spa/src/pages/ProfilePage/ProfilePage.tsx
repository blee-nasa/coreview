import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Button } from "@components/Button";
import { Notice } from "@components/Notice";
import { TextField } from "@components/TextField";
import { Tooltip } from "@components/Tooltip";
import { useCache, useSession, useSessionExpiration, useSetSession, useToasts } from "@contexts";
import { cancelAccount, fetchProfile, HttpError, updateProfile, type Profile } from "@services";
import { Check, CircleCheck, KeyRound, LoaderCircle, OctagonAlert, Pencil, RotateCcw } from "lucide-react";
import PROFILE_CONFIG from "./ProfilePage.json";
import { ChangePasswordModal, type PasswordFields } from "./ChangePasswordModal";
import { DeleteAccountModal } from "./DeleteAccountModal";
import "./ProfilePage.css";
import { Card } from "@components/Card";

const PROFILE_MESSAGE_PLACEHOLDER = [
  PROFILE_CONFIG.PAGE.LOADING,
  PROFILE_CONFIG.PAGE.SAVING,
  PROFILE_CONFIG.PAGE.PROFILE_UPDATED,
  PROFILE_CONFIG.CHANGE_PASSWORD.PASSWORD_UPDATED,
  PROFILE_CONFIG.PAGE.SAVE_ERROR,
  ...Object.values(PROFILE_CONFIG.PAGE.FIELDS).map((label) => `${label}: ${PROFILE_CONFIG.PAGE.INVALID_FIELD}`),
].reduce((longest, message) => message.length > longest.length ? message : longest, "");
type ProfileFields = Pick<Profile["user"], "name" | "email" | "phone" | "affiliation" | "org">;
const PROFILE_FIELD_LABELS: Record<keyof ProfileFields, string> = {
  name: PROFILE_CONFIG.PAGE.FIELDS.NAME,
  email: PROFILE_CONFIG.PAGE.FIELDS.EMAIL,
  phone: PROFILE_CONFIG.PAGE.FIELDS.PHONE,
  affiliation: PROFILE_CONFIG.PAGE.FIELDS.AFFILIATION,
  org: PROFILE_CONFIG.PAGE.FIELDS.ORG,
};
const EMPTY_FIELDS: ProfileFields = { name: "", email: "", phone: "", affiliation: "", org: "" };
const EMPTY_PASSWORDS: PasswordFields = { current_password: "", password: "", password_confirmation: "" };
const PROFILE_CACHE_KEY = "profile";
const profileFields = ({ user: { name, email, phone, affiliation, org } }: Profile): ProfileFields =>
  ({ name, email, phone, affiliation, org });

export const ProfilePage = () => {
  const session = useSession();
  const setSession = useSetSession();
  // Profile responses omit the session's level, so keep it when updating the name.
  const updateSessionName = (name: string) => {
    if (session) setSession({ ...session, name });
  };
  const navigate = useNavigate();
  const cache = useCache();
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const [profile, setProfile] = useState<Profile | null>(() => cache.get<Profile>(PROFILE_CACHE_KEY) ?? null);
  const [fields, setFields] = useState<ProfileFields>(() => profile ? profileFields(profile) : EMPTY_FIELDS);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ProfileFields, string>>>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const [pendingSaves, setPendingSaves] = useState(0);
  const savedProfileRef = useRef<Profile | null>(profile);
  const latestFieldsRef = useRef<ProfileFields>(fields);
  const saveStartedRef = useRef(false);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const mountedRef = useRef(true);
  const [passwords, setPasswords] = useState<PasswordFields>(EMPTY_PASSWORDS);
  const [dialog, setDialog] = useState<"password" | "cancel" | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [dialogNotice, setDialogNotice] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const editingMountedRef = useRef(false);
  const loading = !profile;

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!editingMountedRef.current) {
      editingMountedRef.current = true;
      return;
    }
    contentRef.current?.querySelector<HTMLElement>(editing ? "form input" : ".header button")?.focus();
  }, [editing]);

  useEffect(() => {
    let active = true;
    let dismissErrorToast: (() => void) | undefined;
    fetchProfile().then((result) => {
      // Save responses are newer than this refresh, so they win.
      if (!active || saveStartedRef.current) return;
      const previous = savedProfileRef.current;
      const drafts = { ...latestFieldsRef.current };
      for (const field of Object.keys(PROFILE_FIELD_LABELS) as (keyof ProfileFields)[]) {
        if (!previous || drafts[field] === previous.user[field]) drafts[field] = result.user[field];
      }
      setProfile(result);
      savedProfileRef.current = result;
      latestFieldsRef.current = drafts;
      setFields(drafts);
    }).catch((error) => {
      if (!active) return;
      if (error instanceof HttpError && error.status === 401) {
        expireSession();
        return;
      }
      dismissErrorToast = addToast("error", PROFILE_CONFIG.PAGE.LOAD_ERROR, {
        persistent: true,
        actions: (
          <Button variant="secondary" onClick={() => {
            dismissErrorToast?.();
            setAttempt((current) => current + 1);
          }}>
            <RotateCcw size={16} aria-hidden="true" />
            {PROFILE_CONFIG.PAGE.RETRY}
          </Button>
        ),
      });
    });
    return () => {
      active = false;
      dismissErrorToast?.();
    };
  }, [cache, attempt, addToast, expireSession]);

  useEffect(() => {
    if (profile) cache.set(PROFILE_CACHE_KEY, profile);
  }, [cache, profile]);

  const saveField = (field: keyof ProfileFields, input: HTMLInputElement) => {
    if (!savedProfileRef.current || busy) return;
    const value = input.value;
    if (!input.checkValidity()) {
      setFieldErrors((current) => ({ ...current, [field]: PROFILE_CONFIG.PAGE.INVALID_FIELD }));
      setSaveFailed(false);
      setNotice(null);
      return;
    }
    if (value === savedProfileRef.current.user[field] && pendingSaves === 0) return;
    saveStartedRef.current = true;
    setSaveFailed(false);
    setPendingSaves((current) => current + 1);
    setNotice(null);
    saveQueueRef.current = saveQueueRef.current.then(async () => {
      if (!mountedRef.current || !savedProfileRef.current) return;
      try {
        const result = value === savedProfileRef.current.user[field]
          ? savedProfileRef.current
          : await updateProfile({ [field]: value }, savedProfileRef.current.csrfToken);
        savedProfileRef.current = result;
        if (!mountedRef.current) return;
        setProfile(result);
        updateSessionName(result.user.name);
        if (latestFieldsRef.current[field] === value) {
          latestFieldsRef.current = { ...latestFieldsRef.current, [field]: result.user[field] };
          setFields((current) => ({ ...current, [field]: result.user[field] }));
          setFieldErrors((current) => ({ ...current, [field]: undefined }));
          const allFieldsSaved = (Object.keys(PROFILE_FIELD_LABELS) as (keyof ProfileFields)[])
            .every((key) => latestFieldsRef.current[key] === result.user[key]);
          setNotice(allFieldsSaved ? PROFILE_CONFIG.PAGE.PROFILE_UPDATED : null);
        }
      } catch {
        if (mountedRef.current && latestFieldsRef.current[field] === value) {
          setSaveFailed(true);
          setNotice(null);
        }
      } finally {
        if (mountedRef.current) setPendingSaves((current) => current - 1);
      }
    });
  };

  const openDialog = (nextDialog: "password" | "cancel") => {
    setDialogError(null);
    setDialogNotice(null);
    setNotice(null);
    setPasswords(EMPTY_PASSWORDS);
    setDialog(nextDialog);
  };

  const closeDialog = () => {
    setDialog(null);
    setDialogError(null);
    setDialogNotice(null);
    setPasswords(EMPTY_PASSWORDS);
  };

  const changePasswordField = (field: keyof PasswordFields, value: string) => {
    setPasswords((current) => ({ ...current, [field]: value }));
    setDialogError(null);
    setDialogNotice(null);
  };

  const validatePasswordMatch = () => {
    const { password, password_confirmation } = passwords;
    if (!password.trim() || !password_confirmation.trim()) {
      setDialogError(null);
      setDialogNotice(null);
      return;
    }
    if (password !== password_confirmation) {
      setDialogError(PROFILE_CONFIG.CHANGE_PASSWORD.PASSWORD_MISMATCH);
      setDialogNotice(null);
      return;
    }
    setDialogError(null);
    setDialogNotice(PROFILE_CONFIG.CHANGE_PASSWORD.PASSWORD_MATCH);
  };

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (!profile || busy) return;
    if (passwords.password !== passwords.password_confirmation) {
      setDialogError(PROFILE_CONFIG.CHANGE_PASSWORD.PASSWORD_MISMATCH);
      setDialogNotice(null);
      return;
    }
    setBusy(true);
    saveStartedRef.current = true;
    setDialogError(null);
    setDialogNotice(null);
    setNotice(null);
    try {
      await saveQueueRef.current;
      const result = await updateProfile(passwords, savedProfileRef.current!.csrfToken);
      savedProfileRef.current = result;
      setProfile(result);
      updateSessionName(result.user.name);
      closeDialog();
      setNotice(PROFILE_CONFIG.CHANGE_PASSWORD.PASSWORD_UPDATED);
    } catch (failure) {
      const message = failure instanceof Error && failure.message === PROFILE_CONFIG.CHANGE_PASSWORD.CURRENT_PASSWORD_INVALID
        ? PROFILE_CONFIG.CHANGE_PASSWORD.CURRENT_PASSWORD_INVALID
        : PROFILE_CONFIG.PAGE.SAVE_ERROR;
      setDialogError(message);
    } finally {
      setBusy(false);
    }
  };

  const confirmCancellation = async () => {
    if (!profile || busy) return;
    setBusy(true);
    setDialogError(null);
    try {
      await saveQueueRef.current;
      await cancelAccount(savedProfileRef.current!.csrfToken);
      setSession(null);
      navigate("/", { replace: true });
    } catch {
      setDialogError(PROFILE_CONFIG.DELETE_ACCOUNT.ERROR);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ProfilePage">
      <Card>
        <div className="content" ref={contentRef}>
          <div className="header">
            <h1>{PROFILE_CONFIG.PAGE.TITLE}</h1>
            {editing ? (
              <Button
                onClick={() => {
                  // Blur autosave may have just flagged an invalid field; stay so it can be fixed.
                  if (!Object.values(fieldErrors).some(Boolean)) setEditing(false);
                }}
              >
                <Check size={16} aria-hidden="true" />
                {PROFILE_CONFIG.PAGE.DONE}
              </Button>
            ) : (
              <Button variant="secondary" disabled={!profile || busy} onClick={() => setEditing(true)}>
                <Pencil size={16} aria-hidden="true" />
                {PROFILE_CONFIG.PAGE.EDIT}
              </Button>
            )}
          </div>
          {editing ? (
            <form onSubmit={(event) => event.preventDefault()} aria-busy={loading || busy || pendingSaves > 0}>
              {(Object.keys(PROFILE_FIELD_LABELS) as (keyof ProfileFields)[]).map((field) => (
                <TextField
                  key={field}
                  label={PROFILE_FIELD_LABELS[field]}
                  name={field}
                  type={field === "email" ? "email" : "text"}
                  value={profile ? fields[field] : ""}
                  required
                  loading={loading}
                  disabled={!profile || busy}
                  isValid={fieldErrors[field] ? false : undefined}
                  onChange={(event) => {
                    latestFieldsRef.current = { ...latestFieldsRef.current, [field]: event.target.value };
                    setFields(latestFieldsRef.current);
                    setFieldErrors((current) => ({ ...current, [field]: undefined }));
                    setSaveFailed(false);
                    setNotice(null);
                  }}
                  onBlur={(event) => saveField(field, event.currentTarget)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                      event.preventDefault();
                      saveField(field, event.currentTarget);
                    }
                  }}
                />
              ))}
            </form>
          ) : (
            <dl className="details" aria-busy={loading || pendingSaves > 0}>
              {(Object.keys(PROFILE_FIELD_LABELS) as (keyof ProfileFields)[]).map((field) => (
                <div key={field} className="detail">
                  <dt>{PROFILE_FIELD_LABELS[field]}</dt>
                  <dd className={loading ? "loading" : profile.user[field] ? undefined : "unset"}>
                    {loading ? null : profile.user[field] || PROFILE_CONFIG.PAGE.EMPTY_VALUE}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div className="footer">
            <div className="actions">
              <Button variant="secondary" disabled={!profile || busy} onClick={() => openDialog("password")}>{PROFILE_CONFIG.CHANGE_PASSWORD.TITLE}</Button>
              { /* Deletion is currently broken; disabled the button until fixed. See issue #106 */}
              <Tooltip message={PROFILE_CONFIG.DELETE_ACCOUNT.UNAVAILABLE}>
                <Button variant="destructive" disabled onClick={() => openDialog("cancel")}>{PROFILE_CONFIG.DELETE_ACCOUNT.CONFIRM_LABEL}</Button>
              </Tooltip>
            </div>
            <div className="messages">
              <div className="messagePlaceholder" aria-hidden="true">{PROFILE_MESSAGE_PLACEHOLDER}</div>
              <div className="messageContent">
                {Object.entries(fieldErrors).map(([field, message]) => message && <Notice key={field} message={`${PROFILE_FIELD_LABELS[field as keyof ProfileFields]}: ${message}`} icon={OctagonAlert} variant="error" />)}
                <Notice
                  message={loading ? PROFILE_CONFIG.PAGE.LOADING : pendingSaves > 0 ? PROFILE_CONFIG.PAGE.SAVING : saveFailed ? PROFILE_CONFIG.PAGE.SAVE_ERROR : !Object.values(fieldErrors).some(Boolean) ? notice : null}
                  icon={loading || pendingSaves > 0 ? LoaderCircle : saveFailed ? OctagonAlert : notice === PROFILE_CONFIG.CHANGE_PASSWORD.PASSWORD_UPDATED ? KeyRound : CircleCheck}
                  variant={saveFailed ? "error" : loading || pendingSaves > 0 ? "loading" : "success"}
                />
              </div>
            </div>
          </div>
        </div>
        {dialog === "password" && (
          <ChangePasswordModal
            busy={busy}
            passwords={passwords}
            error={dialogError}
            notice={dialogNotice}
            onPasswordChange={changePasswordField}
            onPasswordBlur={validatePasswordMatch}
            onSubmit={savePassword}
            onCancel={closeDialog}
          />
        )}
        {dialog === "cancel" && (
          <DeleteAccountModal
            busy={busy}
            error={dialogError}
            onCancel={closeDialog}
            onConfirm={confirmCancellation}
          />
        )}
      </Card>
    </div>
  );
};