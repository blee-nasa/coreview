import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Check, CircleCheck, KeyRound, LoaderCircle, LogOut, OctagonAlert, Pencil, Trash2, UserCog } from "lucide-react";
import { ActionList, ActionListItem } from "@components/ActionList";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { CHANGE_PASSWORD_COPY, ChangePasswordModal } from "@components/ChangePasswordModal";
import { MessageSlot } from "@components/MessageSlot";
import { Notice } from "@components/Notice";
import { SectionHeading } from "@components/SectionHeading";
import { TextField } from "@components/TextField";
import { useCache, useLoadFailure, useSession, useSetSession, useToasts } from "@contexts";
import { cancelAccount, destroySession, fetchProfile, longestText, SessionError, updateProfile, type Profile } from "@services";
import PROFILE_CONFIG from "./ProfilePage.json";
import { DeleteAccountModal } from "./DeleteAccountModal";
import "./ProfilePage.css";

const PROFILE_MESSAGE_PLACEHOLDER = longestText(
  PROFILE_CONFIG.PAGE.LOADING,
  PROFILE_CONFIG.PAGE.SAVING,
  PROFILE_CONFIG.PAGE.PROFILE_UPDATED,
  CHANGE_PASSWORD_COPY.PASSWORD_UPDATED,
  PROFILE_CONFIG.PAGE.SAVE_ERROR,
  ...Object.values(PROFILE_CONFIG.PAGE.FIELDS).map((label) => `${label}: ${PROFILE_CONFIG.PAGE.INVALID_FIELD}`),
);
type ProfileFields = Pick<Profile["user"], "name" | "email" | "phone" | "affiliation" | "org">;
const PROFILE_FIELD_LABELS: Record<keyof ProfileFields, string> = {
  name: PROFILE_CONFIG.PAGE.FIELDS.NAME,
  email: PROFILE_CONFIG.PAGE.FIELDS.EMAIL,
  phone: PROFILE_CONFIG.PAGE.FIELDS.PHONE,
  affiliation: PROFILE_CONFIG.PAGE.FIELDS.AFFILIATION,
  org: PROFILE_CONFIG.PAGE.FIELDS.ORG,
};
const PROFILE_FIELD_NAMES = Object.keys(PROFILE_FIELD_LABELS) as (keyof ProfileFields)[];
const EMPTY_FIELDS: ProfileFields = { name: "", email: "", phone: "", affiliation: "", org: "" };
const PROFILE_CACHE_KEY = "profile";
const profileFields = ({ user: { name, email, phone, affiliation, org } }: Profile): ProfileFields =>
  ({ name, email, phone, affiliation, org });

export const ProfilePage = () => {
  const session = useSession();
  const setSession = useSetSession();
  const updateSessionNameKeepingLevel = (name: string) => {
    if (session) setSession({ ...session, name });
  };
  const navigate = useNavigate();
  const cache = useCache();
  const { addToast } = useToasts();
  const { attempt, reportLoadFailure } = useLoadFailure(PROFILE_CONFIG.PAGE.LOAD_ERROR, PROFILE_CONFIG.PAGE.RETRY);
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
  const [dialog, setDialog] = useState<"password" | "cancel" | null>(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const editingMountedRef = useRef(false);
  const loading = !profile;
  const hasFieldErrors = Object.values(fieldErrors).some(Boolean);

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
      if (!active || saveStartedRef.current) return;
      const previous = savedProfileRef.current;
      const drafts = { ...latestFieldsRef.current };
      for (const field of PROFILE_FIELD_NAMES) {
        if (!previous || drafts[field] === previous.user[field]) drafts[field] = result.user[field];
      }
      setProfile(result);
      savedProfileRef.current = result;
      latestFieldsRef.current = drafts;
      setFields(drafts);
    }).catch((error) => {
      if (active) dismissErrorToast = reportLoadFailure(error);
    });
    return () => {
      active = false;
      dismissErrorToast?.();
    };
  }, [cache, attempt, reportLoadFailure]);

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
        updateSessionNameKeepingLevel(result.user.name);
        if (latestFieldsRef.current[field] === value) {
          latestFieldsRef.current = { ...latestFieldsRef.current, [field]: result.user[field] };
          setFields((current) => ({ ...current, [field]: result.user[field] }));
          setFieldErrors((current) => ({ ...current, [field]: undefined }));
          const allFieldsSaved = PROFILE_FIELD_NAMES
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
    setNotice(null);
    setDialog(nextDialog);
  };

  const closeDialog = () => {
    setDialog(null);
    setDialogError(null);
  };

  const waitForFieldSaves = async () => {
    saveStartedRef.current = true;
    await saveQueueRef.current;
  };

  const applyPasswordChange = (result: Profile) => {
    savedProfileRef.current = result;
    setProfile(result);
    updateSessionNameKeepingLevel(result.user.name);
    closeDialog();
    setNotice(CHANGE_PASSWORD_COPY.PASSWORD_UPDATED);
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

  const logOut = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await saveQueueRef.current;
      await destroySession();
      setSession(null);
      navigate("/", { replace: true });
      addToast("success", PROFILE_CONFIG.PAGE.LOGGED_OUT);
    } catch (error) {
      addToast(
        "error",
        error instanceof SessionError
          ? `${error.status}: ${error.message}`
          : PROFILE_CONFIG.PAGE.LOG_OUT_ERROR,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ProfilePage">
      <Card className="profile">
        <div className="content" ref={contentRef}>
          <div className="header">
            <h1>{PROFILE_CONFIG.PAGE.TITLE}</h1>
            {editing ? (
              <Button
                onClick={() => {
                  if (!hasFieldErrors) setEditing(false);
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
            <form className="fields" onSubmit={(event) => event.preventDefault()} aria-busy={loading || busy || pendingSaves > 0}>
              {PROFILE_FIELD_NAMES.map((field) => (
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
            <dl className="fields" aria-busy={loading || pendingSaves > 0}>
              {PROFILE_FIELD_NAMES.map((field) => (
                <div key={field} className="detail">
                  <dt>{PROFILE_FIELD_LABELS[field]}</dt>
                  <dd className={loading ? "loading" : profile.user[field] ? undefined : "unset"}>
                    {loading ? null : profile.user[field] || PROFILE_CONFIG.PAGE.EMPTY_VALUE}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <MessageSlot placeholder={PROFILE_MESSAGE_PLACEHOLDER}>
            {Object.entries(fieldErrors).map(([field, message]) => message && <Notice key={field} message={`${PROFILE_FIELD_LABELS[field as keyof ProfileFields]}: ${message}`} icon={OctagonAlert} variant="error" />)}
            <Notice
              message={loading ? PROFILE_CONFIG.PAGE.LOADING : pendingSaves > 0 ? PROFILE_CONFIG.PAGE.SAVING : saveFailed ? PROFILE_CONFIG.PAGE.SAVE_ERROR : !hasFieldErrors ? notice : null}
              icon={loading || pendingSaves > 0 ? LoaderCircle : saveFailed ? OctagonAlert : notice === CHANGE_PASSWORD_COPY.PASSWORD_UPDATED ? KeyRound : CircleCheck}
              variant={saveFailed ? "error" : loading || pendingSaves > 0 ? "loading" : "success"}
            />
          </MessageSlot>
        </div>
      </Card>
      <Card className="account">
        <SectionHeading icon={UserCog}>{PROFILE_CONFIG.PAGE.ACCOUNT}</SectionHeading>
        <ActionList>
          <ActionListItem icon={KeyRound} disabled={!profile || busy} onClick={() => openDialog("password")}>
            {CHANGE_PASSWORD_COPY.TITLE}
          </ActionListItem>
          <ActionListItem icon={LogOut} disabled={busy} onClick={logOut}>
            {busy ? PROFILE_CONFIG.PAGE.LOGGING_OUT : PROFILE_CONFIG.PAGE.LOG_OUT}
          </ActionListItem>
          <ActionListItem icon={Trash2} variant="destructive" disabled tooltip={PROFILE_CONFIG.DELETE_ACCOUNT.UNAVAILABLE} onClick={() => openDialog("cancel")}>
            {PROFILE_CONFIG.DELETE_ACCOUNT.TITLE}
          </ActionListItem>
        </ActionList>
      </Card>
      {dialog === "password" && profile && (
        <ChangePasswordModal
          csrfToken={profile.csrfToken}
          beforeSave={waitForFieldSaves}
          onSaved={applyPasswordChange}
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
    </div>
  );
};