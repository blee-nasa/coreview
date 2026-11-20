import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import { badgeFor } from "@components/Badge";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { DOCUMENT_ROLE_BADGES } from "@components/DocumentRoleBadge";
import { DOCUMENT_STATUS_BADGES } from "@components/DocumentStatusBadge";
import { DocumentSummary } from "@components/DocumentSummary";
import { DOCUMENT_TYPE_BADGES } from "@components/DocumentTypeBadge";
import { Select, type SelectOption } from "@components/Select";
import { useCache, useLoadFailure } from "@contexts";
import { formatDate, getAssignableDocuments, type AssignableDocument } from "@services";
import { AssignmentForm } from "./AssignmentForm";
import COPY from "./AssignmentsPage.json";
import "./AssignmentsPage.css";

const CACHE_KEY = "assignableDocuments";
const DOCUMENT_PARAM = "document";

type Person = { name: string | null; org: string | null; email: string };

const typeLabel = ({ category, otherDocType }: AssignableDocument) =>
  category === "Other" && otherDocType ? otherDocType : category && badgeFor(DOCUMENT_TYPE_BADGES, category).text;

const subjectLabel = ({ subject, otherSubject }: AssignableDocument) =>
  subject && otherSubject ? `${subject}${COPY.SUMMARY.OTHER_SUBJECT_SEPARATOR}${otherSubject}` : subject;

const personTerms = ({ name, org, email }: Person) => [name, org, email];

const documentOption = (document: AssignableDocument): SelectOption => ({
  value: String(document.id),
  label: document.title,
  note: badgeFor(DOCUMENT_STATUS_BADGES, document.stage).text,
  searchTerms: [
    ...document.authors.flatMap(({ name, affiliation, org, email }) => [name, affiliation, org, email]),
    ...(document.contact ? personTerms(document.contact) : []),
    ...document.reviewers.flatMap(personTerms),
    typeLabel(document),
    subjectLabel(document),
  ].filter((term): term is string => !!term),
});

const summaryDetails = (document: AssignableDocument) => [
  { label: COPY.SUMMARY.STAGE, value: badgeFor(DOCUMENT_STATUS_BADGES, document.stage).text },
  { label: COPY.SUMMARY.CONTACT, value: document.contact?.name },
  { label: COPY.SUMMARY.SUBMITTED, value: formatDate(document.submittedOn) },
  { label: COPY.SUMMARY.DUE_DATE, value: document.dueDate ? formatDate(document.dueDate) : COPY.SUMMARY.NO_DUE_DATE },
  { label: COPY.SUMMARY.WBS, value: document.wbs },
  { label: COPY.SUMMARY.AVAILABILITY, value: document.availability },
  { label: COPY.SUMMARY.CONFERENCE_NAME, value: document.conferenceName },
  { label: COPY.SUMMARY.CONFERENCE_LOCATION, value: document.conferenceLocation },
  { label: COPY.SUMMARY.CONFERENCE_DATE, value: document.conferenceDate && formatDate(document.conferenceDate) },
  { label: COPY.SUMMARY.PRESENTER, value: document.presenter },
  {
    label: COPY.SUMMARY.REVIEWERS,
    value: document.reviewers.length
      ? document.reviewers.map(({ role, name, email }) => `${name || email} (${badgeFor(DOCUMENT_ROLE_BADGES, role).text})`).join(", ")
      : COPY.SUMMARY.NO_REVIEWERS,
    wide: true,
  },
  { label: COPY.SUMMARY.NOTES, value: document.notes, wide: true },
];

const SKELETON_DETAILS = [
  { label: COPY.SUMMARY.STAGE },
  { label: COPY.SUMMARY.CONTACT },
  { label: COPY.SUMMARY.SUBMITTED },
  { label: COPY.SUMMARY.DUE_DATE },
  { label: COPY.SUMMARY.REVIEWERS, wide: true },
];

export const AssignmentsPage = () => {
  const cache = useCache();
  const { key: navigationKey } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { attempt, reportLoadFailure } = useLoadFailure(COPY.LOAD_ERROR, COPY.RETRY);
  const [documents, setDocuments] = useState<AssignableDocument[] | null>(() => cache.get<AssignableDocument[]>(CACHE_KEY) ?? null);
  const options = useMemo(() => (documents ?? []).map(documentOption), [documents]);
  const selectedId = searchParams.get(DOCUMENT_PARAM) ?? "";
  const selected = documents?.find(({ id }) => String(id) === selectedId);
  const [dirty, setDirty] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    getAssignableDocuments(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDocuments(data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) dismissErrorToast = reportLoadFailure(error);
      });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [attempt, navigationKey, reportLoadFailure]);

  useEffect(() => {
    if (documents) cache.set(CACHE_KEY, documents);
  }, [cache, documents]);

  const select = useCallback((value: string) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set(DOCUMENT_PARAM, value);
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const firstId = documents?.[0]?.id;
  const hasSelectionParam = searchParams.has(DOCUMENT_PARAM);
  const awaitingSelection = !selected && (documents === null || (!hasSelectionParam && documents.length > 0));
  useEffect(() => {
    if (!hasSelectionParam && firstId !== undefined) select(String(firstId));
  }, [hasSelectionParam, firstId, select]);

  const requestSelect = (value: string) => {
    if (value === selectedId) return;
    if (dirty) setPendingId(value);
    else select(value);
  };

  const replaceDocument = useCallback((saved: AssignableDocument) => {
    setDocuments((current) => current && current.map((document) => document.id === saved.id ? saved : document));
  }, []);

  return (
    <div className="AssignmentsPage">
      <h1>{COPY.TITLE}</h1>
      <Select
        className="documentSelect"
        label={COPY.SELECTOR.LABEL}
        placeholder={documents?.length === 0 ? COPY.SELECTOR.EMPTY : COPY.SELECTOR.PLACEHOLDER}
        options={options}
        value={selected ? selectedId : ""}
        required
        loading={documents === null}
        disabled={documents?.length === 0}
        searchable
        searchLabel={COPY.SELECTOR.SEARCH}
        noResultsMessage={COPY.SELECTOR.NO_MATCHES}
        onChange={requestSelect}
      />
      {selected && (
        <DocumentSummary
          heading={COPY.SUMMARY.HEADING}
          category={selected.category}
          typeLabel={typeLabel(selected)}
          subject={subjectLabel(selected)}
          title={selected.title}
          authors={selected.authors.map(({ name }) => name ?? "")}
          details={summaryDetails(selected)}
        />
      )}
      {awaitingSelection && <DocumentSummary heading={COPY.SUMMARY.HEADING} details={SKELETON_DETAILS} loading />}
      {(selected || awaitingSelection) && (
        <AssignmentForm key={selected?.id} document={selected ?? null} onSaved={replaceDocument} onDirtyChange={setDirty} />
      )}
      {pendingId !== null && (
        <ConfirmDialog
          title={COPY.DISCARD_DIALOG.TITLE}
          confirmLabel={COPY.DISCARD_DIALOG.CONFIRM}
          cancelLabel={COPY.DISCARD_DIALOG.CANCEL}
          onCancel={() => setPendingId(null)}
          onConfirm={() => {
            select(pendingId);
            setPendingId(null);
          }}
        >
          {COPY.DISCARD_DIALOG.DESCRIPTION}
        </ConfirmDialog>
      )}
    </div>
  );
};
