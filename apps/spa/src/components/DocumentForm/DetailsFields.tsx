import { FileDrop } from "@components/FileDrop";
import { Fieldset } from "@components/Fieldset";
import { Select } from "@components/Select";
import { TextArea } from "@components/TextArea";
import { TextField } from "@components/TextField";
import type { NewDocumentOptions } from "@services";
import type { DraftChange, NewDocumentDraft } from "./draft";
import type { DraftErrors } from "./validation";
import DOCUMENT_FORM_CONFIG from "./DocumentForm.json";

const COPY = DOCUMENT_FORM_CONFIG.DETAILS;

interface DetailsFieldsProps {
  draft: NewDocumentDraft;
  errors: DraftErrors;
  /** null while the choices load. */
  options: NewDocumentOptions | null;
  disabled?: boolean;
  /** Shows the required file upload, which only new submissions have. */
  withFile?: boolean;
  onChange: DraftChange;
}

export const DetailsFields = ({ draft, errors, options, disabled, withFile = true, onChange }: DetailsFieldsProps) => (
  <Fieldset legend={COPY.LEGEND} columns={3} disabled={disabled}>
    {withFile && (
      <FileDrop
        className="wide"
        label={COPY.FILE}
        prompt={COPY.FILE_PROMPT}
        clearLabel={COPY.FILE_CLEAR}
        file={draft.file}
        required
        disabled={disabled}
        isValid={errors.file ? false : undefined}
        onChange={(file) => onChange("file", file)}
      />
    )}
    <Select
      label={COPY.AVAILABILITY}
      placeholder={COPY.AVAILABILITY_PLACEHOLDER}
      options={(options?.availabilityTypes ?? []).map((type) => ({ value: type, label: type }))}
      value={draft.availability}
      loading={!options}
      onChange={(event) => onChange("availability", event.target.value)}
    />
    <TextField label={COPY.WBS} value={draft.wbs} onChange={(event) => onChange("wbs", event.target.value)} />
    <TextField
      label={COPY.DUE_DATE}
      type="date"
      value={draft.dueDate}
      isValid={errors.dueDate ? false : undefined}
      onChange={(event) => onChange("dueDate", event.target.value)}
    />
    <TextArea className="wide" label={COPY.NOTES} value={draft.notes} onChange={(event) => onChange("notes", event.target.value)} />
  </Fieldset>
);
