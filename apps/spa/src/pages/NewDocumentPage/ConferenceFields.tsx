import { Fieldset } from "@components/Fieldset";
import { TextField } from "@components/TextField";
import type { DraftChange, NewDocumentDraft } from "./draft";
import type { DraftErrors } from "./validation";
import NEW_DOCUMENT_CONFIG from "./NewDocumentPage.json";

const COPY = NEW_DOCUMENT_CONFIG.CONFERENCE;

interface ConferenceFieldsProps {
  draft: NewDocumentDraft;
  errors: DraftErrors;
  disabled?: boolean;
  onChange: DraftChange;
}

export const ConferenceFields = ({ draft, errors, disabled, onChange }: ConferenceFieldsProps) => (
  <Fieldset legend={COPY.LEGEND} disabled={disabled}>
    <TextField label={COPY.NAME} value={draft.conferenceName} onChange={(event) => onChange("conferenceName", event.target.value)} />
    <TextField
      label={COPY.DATE}
      type="date"
      value={draft.conferenceDate}
      isValid={errors.conferenceDate ? false : undefined}
      onChange={(event) => onChange("conferenceDate", event.target.value)}
    />
    <TextField label={COPY.LOCATION} value={draft.conferenceLocation} onChange={(event) => onChange("conferenceLocation", event.target.value)} />
    <TextField label={COPY.PRESENTER} value={draft.presenter} onChange={(event) => onChange("presenter", event.target.value)} />
  </Fieldset>
);
