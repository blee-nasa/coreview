import { Fieldset } from "@components/Fieldset";
import { Select } from "@components/Select";
import { TextField } from "@components/TextField";
import type { NewDocumentOptions } from "@services";
import { OTHER_CATEGORY, OTHER_SUBJECT, type DraftChange, type NewDocumentDraft } from "./draft";
import type { DraftErrors } from "./validation";
import DOCUMENT_FORM_CONFIG from "./DocumentForm.json";

const COPY = DOCUMENT_FORM_CONFIG.DOCUMENT;

interface DocumentFieldsProps {
  draft: NewDocumentDraft;
  errors: DraftErrors;
  /** null while the choices load. */
  options: NewDocumentOptions | null;
  disabled?: boolean;
  /** The subject can't change after submission. */
  subjectLocked?: boolean;
  onChange: DraftChange;
}

export const DocumentFields = ({ draft, errors, options, disabled, subjectLocked, onChange }: DocumentFieldsProps) => {
  const loading = !options;
  const isOtherType = draft.category === OTHER_CATEGORY;
  const isOtherSubject = options?.subjects.some(({ id, name }) => String(id) === draft.subjectId && name === OTHER_SUBJECT) ?? false;

  return (
    <Fieldset legend={COPY.LEGEND} disabled={disabled}>
      <Select
        label={COPY.TYPE}
        placeholder={COPY.TYPE_PLACEHOLDER}
        options={options?.documentTypes ?? []}
        value={draft.category}
        required
        loading={loading}
        isValid={errors.category ? false : undefined}
        onChange={(event) => onChange("category", event.target.value)}
      />
      <TextField
        label={COPY.OTHER_TYPE}
        value={draft.otherDocType}
        required={isOtherType}
        disabled={!isOtherType}
        isValid={errors.otherDocType ? false : undefined}
        onChange={(event) => onChange("otherDocType", event.target.value)}
      />
      <Select
        label={subjectLocked ? COPY.SUBJECT_LOCKED : COPY.SUBJECT}
        placeholder={COPY.SUBJECT_PLACEHOLDER}
        options={(options?.subjects ?? []).map(({ id, name }) => ({ value: String(id), label: name }))}
        value={draft.subjectId}
        required
        disabled={subjectLocked}
        loading={loading}
        isValid={errors.subjectId ? false : undefined}
        onChange={(event) => onChange("subjectId", event.target.value)}
      />
      <TextField
        label={COPY.OTHER_SUBJECT}
        value={draft.otherSubject}
        required={isOtherSubject}
        disabled={!isOtherSubject}
        isValid={errors.otherSubject ? false : undefined}
        onChange={(event) => onChange("otherSubject", event.target.value)}
      />
    </Fieldset>
  );
};
