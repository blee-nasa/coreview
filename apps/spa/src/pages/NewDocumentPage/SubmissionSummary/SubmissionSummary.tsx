import { Card } from "@components/Card";
import { DetailList } from "@components/DetailList";
import { DocumentHeader } from "@components/DocumentHeader";
import { formatDate, type NewDocumentOptions } from "@services";
import { findSubject, OTHER_CATEGORY, OTHER_SUBJECT, type NewDocumentDraft } from "@components/DocumentForm";
import NEW_DOCUMENT_CONFIG from "../NewDocumentPage.json";
import "./SubmissionSummary.css";

const COPY = NEW_DOCUMENT_CONFIG.SUMMARY;

interface SubmissionSummaryProps {
  draft: NewDocumentDraft;
  options: NewDocumentOptions | null;
}

export const SubmissionSummary = ({ draft, options }: SubmissionSummaryProps) => {
  const type = options?.documentTypes.find(({ value }) => value === draft.category);
  const subject = options && findSubject(options.subjects, draft.subjectId);
  const typeLabel = type && (type.value === OTHER_CATEGORY && draft.otherDocType.trim() || type.label);
  const subjectLabel = subject && (subject.name === OTHER_SUBJECT && draft.otherSubject.trim() || subject.name);
  const details = [
    { label: COPY.DUE_DATE, value: draft.dueDate ? formatDate(draft.dueDate) : COPY.NO_DUE_DATE },
    { label: COPY.FILE, value: draft.file?.name },
    { label: COPY.WBS, value: draft.wbs.trim() },
    { label: COPY.AVAILABILITY, value: draft.availability },
    { label: COPY.CONFERENCE_NAME, value: draft.conferenceName.trim() },
    { label: COPY.CONFERENCE_LOCATION, value: draft.conferenceLocation.trim() },
    { label: COPY.CONFERENCE_DATE, value: draft.conferenceDate && formatDate(draft.conferenceDate) },
    { label: COPY.PRESENTER, value: draft.presenter.trim() },
    { label: COPY.NOTES, value: draft.notes.trim(), wide: true },
  ];

  return (
    <Card className="SubmissionSummary">
      <h2>{COPY.HEADING}</h2>
      <DocumentHeader
        level={3}
        category={draft.category}
        typeLabel={typeLabel}
        subject={subjectLabel}
        title={draft.title}
        authors={draft.authors.map(({ name }) => name)}
        missing={{ type: COPY.NO_TYPE, subject: COPY.NO_SUBJECT, title: COPY.NO_TITLE, authors: COPY.NO_AUTHORS }}
      />
      <DetailList items={details} />
    </Card>
  );
};
