import type { FormEvent, ReactNode, RefObject } from "react";
import { TextField } from "@components/TextField";
import type { AuthorChoice, NewDocumentOptions } from "@services";
import { AuthorsTable } from "./AuthorsTable";
import { ConferenceFields } from "./ConferenceFields";
import { DetailsFields } from "./DetailsFields";
import { DocumentFields } from "./DocumentFields";
import type { DraftChange, NewDocumentDraft } from "./draft";
import type { DraftErrors } from "./validation";
import DOCUMENT_FORM_CONFIG from "./DocumentForm.json";
import "./DocumentForm.css";

interface DocumentFormProps {
  formRef?: RefObject<HTMLFormElement | null>;
  draft: NewDocumentDraft;
  errors: DraftErrors;
  options: NewDocumentOptions | null;
  authorChoices: AuthorChoice[] | null;
  busy?: boolean;
  loading?: boolean;
  editing?: boolean;
  children?: ReactNode;
  actions: ReactNode;
  onChange: DraftChange;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export const DocumentForm = ({
  formRef,
  draft,
  errors,
  options,
  authorChoices,
  busy = false,
  loading = false,
  editing = false,
  children,
  actions,
  onChange,
  onSubmit,
}: DocumentFormProps) => {
  const fieldProps = { draft, errors, disabled: busy || loading, onChange };
  return (
    <form ref={formRef} className="DocumentForm" noValidate aria-busy={busy || loading} onSubmit={onSubmit}>
      <TextField
        label={DOCUMENT_FORM_CONFIG.TITLE_FIELD}
        value={draft.title}
        required
        disabled={busy}
        loading={loading}
        isValid={errors.title ? false : undefined}
        onChange={(event) => onChange("title", event.target.value)}
      />
      <AuthorsTable
        authors={draft.authors}
        choices={loading ? null : authorChoices}
        disabled={busy || loading}
        isValid={errors.authors ? false : undefined}
        onChange={(authors) => onChange("authors", authors)}
      />
      <div className="groups">
        <DocumentFields {...fieldProps} options={options} subjectLocked={editing} />
        <ConferenceFields {...fieldProps} />
      </div>
      <DetailsFields {...fieldProps} options={options} withFile={!editing} />
      {children}
      <div className="actions">{actions}</div>
    </form>
  );
};
