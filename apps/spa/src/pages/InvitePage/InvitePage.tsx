import { useState, type FormEvent } from "react";
import { CircleCheck, LoaderCircle, OctagonAlert, Send } from "lucide-react";
import { Button } from "@components/Button";
import { Notice } from "@components/Notice";
import { TextField } from "@components/TextField";
import { useSessionExpiration } from "@contexts";
import { createInvitation, getInvitationOptions, HttpError, type Invitation } from "@services";
import INVITE_CONFIG from "./InvitePage.json";
import "./InvitePage.css";

const COPY = INVITE_CONFIG.PAGE;
const EMPTY_FIELDS: Invitation = { email: "", name: "", phone: "", affiliation: "", org: "" };
const FIELD_LABELS: Record<keyof Invitation, string> = {
  email: COPY.FIELDS.EMAIL,
  name: COPY.FIELDS.NAME,
  phone: COPY.FIELDS.PHONE,
  affiliation: COPY.FIELDS.AFFILIATION,
  org: COPY.FIELDS.ORG,
};
const MESSAGE_PLACEHOLDER = [COPY.SENDING, COPY.SENT, COPY.SEND_ERROR]
  .reduce((longest, message) => message.length > longest.length ? message : longest, "");

export const InvitePage = () => {
  const expireSession = useSessionExpiration();
  const [fields, setFields] = useState<Invitation>(EMPTY_FIELDS);
  const [validFields, setValidFields] = useState<Partial<Record<keyof Invitation, boolean>>>({});
  const [invalidFields, setInvalidFields] = useState<Partial<Record<keyof Invitation, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formValid = (Object.keys(FIELD_LABELS) as (keyof Invitation)[]).every((field) => validFields[field]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formValid || sending) return;
    setSending(true);
    setSent(false);
    setError(null);
    try {
      const options = await getInvitationOptions();
      await createInvitation(fields, options.csrfToken);
      setFields(EMPTY_FIELDS);
      setValidFields({});
      setInvalidFields({});
      setSent(true);
    } catch (failure) {
      if (failure instanceof HttpError && failure.status === 401) {
        expireSession();
        return;
      }
      setError(failure instanceof Error && failure.message ? `${COPY.SEND_ERROR} ${failure.message}` : COPY.SEND_ERROR);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="InvitePage">
      <div className="content">
        <h1>{COPY.TITLE}</h1>
        <form onSubmit={submit} aria-busy={sending}>
          {(Object.keys(FIELD_LABELS) as (keyof Invitation)[]).map((field) => (
            <TextField
              key={field}
              label={FIELD_LABELS[field]}
              name={field}
              type={field === "email" ? "email" : "text"}
              value={fields[field]}
              required
              disabled={sending}
              isValid={invalidFields[field] ? false : undefined}
              onChange={(event) => {
                const valid = event.currentTarget.validity.valid && Boolean(event.currentTarget.value.trim());
                setValidFields((current) => ({ ...current, [field]: valid }));
                setFields((current) => ({ ...current, [field]: event.target.value }));
                setInvalidFields((current) => ({ ...current, [field]: false }));
                setError(null);
                setSent(false);
              }}
              onBlur={(event) => {
                const invalid = !event.currentTarget.validity.valid || !event.currentTarget.value.trim();
                setInvalidFields((current) => ({ ...current, [field]: invalid }));
              }}
            />
          ))}
          <div className="actions">
            <Button type="submit" disabled={!formValid || sending}>
              <Send size={16} aria-hidden="true" />
              {COPY.SUBMIT}
            </Button>
          </div>
          <div className="messages">
            <div className="messagePlaceholder" aria-hidden="true">{MESSAGE_PLACEHOLDER}</div>
            <Notice
              message={sending ? COPY.SENDING : error ?? (sent ? COPY.SENT : null)}
              icon={sending ? LoaderCircle : error ? OctagonAlert : CircleCheck}
              variant={sending ? "loading" : error ? "error" : "success"}
            />
          </div>
        </form>
      </div>
    </div>
  );
};