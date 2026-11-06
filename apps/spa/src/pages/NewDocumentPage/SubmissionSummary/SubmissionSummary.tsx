import { FileText } from "lucide-react";
import { Card } from "@components/Card";
import type { NewDocumentOptions } from "@services";
import { OTHER_CATEGORY, OTHER_SUBJECT, type NewDocumentDraft } from "../draft";
import NEW_DOCUMENT_CONFIG from "../NewDocumentPage.json";
import "./SubmissionSummary.css";

const COPY = NEW_DOCUMENT_CONFIG.SUMMARY;

const formatDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { dateStyle: "medium" });
};

interface SubmissionSummaryProps {
  draft: NewDocumentDraft;
  options: NewDocumentOptions | null;
}

export const SubmissionSummary = ({ draft, options }: SubmissionSummaryProps) => {
  const type = options?.documentTypes.find(({ value }) => value === draft.category);
  const subject = options?.subjects.find(({ id }) => String(id) === draft.subjectId);
  const typeLabel = type && (type.value === OTHER_CATEGORY && draft.otherDocType.trim() || type.label);
  const subjectLabel = subject && (subject.name === OTHER_SUBJECT && draft.otherSubject.trim() || subject.name);
  const authorNames = draft.authors.map(({ name }) => name.trim()).filter(Boolean);
  const details = [
    { label: COPY.DUE_DATE, value: draft.dueDate ? formatDate(draft.dueDate) : COPY.NO_DUE_DATE },
    { label: COPY.FILE, value: draft.file?.name },
    { label: COPY.WBS, value: draft.wbs.trim() },
    { label: COPY.AVAILABILITY, value: draft.availability },
    { label: COPY.CONFERENCE_NAME, value: draft.conferenceName.trim() },
    { label: COPY.CONFERENCE_LOCATION, value: draft.conferenceLocation.trim() },
    { label: COPY.CONFERENCE_DATE, value: draft.conferenceDate && formatDate(draft.conferenceDate) },
    { label: COPY.PRESENTER, value: draft.presenter.trim() },
  ].filter(({ value }) => value);

  return (
    <Card className="SubmissionSummary">
      <h2>{COPY.HEADING}</h2>
      <p className="meta">
        <span className={typeLabel ? undefined : "missing"}>{typeLabel || COPY.NO_TYPE}</span>
        <span aria-hidden="true">•</span>
        <span className={subjectLabel ? undefined : "missing"}>{subjectLabel || COPY.NO_SUBJECT}</span>
      </p>
      <h3>
        <FileText size={20} aria-hidden="true" />
        <span className={draft.title.trim() ? undefined : "missing"}>{draft.title.trim() || COPY.NO_TITLE}</span>
      </h3>
      <p className={authorNames.length ? "authors" : "authors missing"}>
        {authorNames.length ? authorNames.join(", ") : COPY.NO_AUTHORS}
      </p>
      <dl>
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        {draft.notes.trim() && (
          <div className="notes">
            <dt>{COPY.NOTES}</dt>
            <dd>{draft.notes.trim()}</dd>
          </div>
        )}
      </dl>
    </Card>
  );
};
