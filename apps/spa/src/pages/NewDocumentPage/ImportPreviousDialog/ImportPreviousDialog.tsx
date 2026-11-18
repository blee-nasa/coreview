import { useEffect, useEffectEvent, useState } from "react";
import { Button } from "@components/Button";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { draftFromDetail, type NewDocumentDraft } from "@components/DocumentForm";
import { Select } from "@components/Select";
import { Toggle } from "@components/Toggle";
import { useSession, useSessionExpiration } from "@contexts";
import { getDocument, getImportSources, isUnauthorized, type DocumentSummary, type NewDocumentOptions } from "@services";
import { defaultImportSelection, IMPORT_GROUP_KEYS, mergeImportedDraft, type ImportSelection } from "../importPrevious";
import { SubmissionSummary } from "../SubmissionSummary";
import NEW_DOCUMENT_CONFIG from "../NewDocumentPage.json";
import "./ImportPreviousDialog.css";

const COPY = NEW_DOCUMENT_CONFIG.IMPORT_DIALOG;
const ERROR_PLACEHOLDER = [COPY.LIST_ERROR, COPY.DETAIL_ERROR, COPY.SOURCE_REQUIRED, COPY.FIELDS_REQUIRED]
  .reduce((longest, message) => message.length > longest.length ? message : longest, "");

interface ImportPreviousDialogProps {
  draft: NewDocumentDraft;
  options: NewDocumentOptions;
  onCancel: () => void;
  onImport: (next: NewDocumentDraft, selection: ImportSelection) => void;
}

export const ImportPreviousDialog = ({ draft, options, onCancel, onImport }: ImportPreviousDialogProps) => {
  const currentUserId = useSession()?.id;
  const expireSession = useSessionExpiration();
  const handleUnauthorized = useEffectEvent((error: unknown) => {
    if (!isUnauthorized(error)) return false;
    expireSession();
    return true;
  });
  const [selection, setSelection] = useState(() => defaultImportSelection(draft, currentUserId));
  const [sources, setSources] = useState<DocumentSummary[] | null>(null);
  const [sourceId, setSourceId] = useState("");
  const [source, setSource] = useState<{ id: string; draft: NewDocumentDraft } | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [attemptedImport, setAttemptedImport] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getImportSources(controller.signal).then((result) => {
      if (!controller.signal.aborted) setSources(result);
    }).catch((error: unknown) => {
      if (controller.signal.aborted || handleUnauthorized(error)) return;
      setListError(error instanceof Error ? `${COPY.LIST_ERROR}: ${error.message}` : COPY.LIST_ERROR);
    });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (!sourceId) return;
    const controller = new AbortController();
    getDocument(Number(sourceId), controller.signal).then((detail) => {
      if (!controller.signal.aborted) setSource({ id: sourceId, draft: draftFromDetail(detail) });
    }).catch((error: unknown) => {
      if (controller.signal.aborted || handleUnauthorized(error)) return;
      setDetailError(error instanceof Error ? `${COPY.DETAIL_ERROR}: ${error.message}` : COPY.DETAIL_ERROR);
    });
    return () => controller.abort();
  }, [sourceId, attempt]);

  const selectedSource = source?.id === sourceId ? source.draft : null;
  const preview = selectedSource ? mergeImportedDraft(draft, selectedSource, selection) : draft;
  const loadError = listError ?? detailError;
  const hasSelectedFields = IMPORT_GROUP_KEYS.some((group) => selection[group]);
  const validationError = !sourceId ? COPY.SOURCE_REQUIRED : !hasSelectedFields ? COPY.FIELDS_REQUIRED : null;

  return (
    <ConfirmDialog
      className="ImportPreviousDialog"
      title={COPY.TITLE}
      role="dialog"
      confirmVariant="primary"
      confirmLabel={COPY.CONFIRM}
      cancelLabel={COPY.CANCEL}
      confirmDisabled={!sources?.length || !!loadError || (!!sourceId && !selectedSource)}
      error={loadError ?? (attemptedImport ? validationError : null)}
      reserveErrorSpace
      errorPlaceholder={ERROR_PLACEHOLDER}
      notice={loadError && <Button variant="secondary" onClick={() => {
        setListError(null);
        setDetailError(null);
        setSource(null);
        setAttempt((current) => current + 1);
      }}>{COPY.RETRY}</Button>}
      onCancel={onCancel}
      onConfirm={() => {
        setAttemptedImport(true);
        if (selectedSource && !loadError && !validationError) onImport(preview, selection);
      }}
    >
      <div ref={setPortalContainer}>
        <Select
          portalContainer={portalContainer ?? undefined}
          label={COPY.SOURCE}
          placeholder={sources?.length === 0 ? COPY.EMPTY : COPY.PLACEHOLDER}
          options={(sources ?? []).map((document) => ({
            value: String(document.id),
            label: document.title,
            note: COPY.DOCUMENT_ID.replace("{id}", String(document.id)),
            searchTerms: document.authors.map(({ name }) => name ?? ""),
          }))}
          value={sourceId}
          isValid={attemptedImport && !sourceId ? false : undefined}
          loading={sources === null && !listError}
          disabled={sources === null || sources.length === 0}
          searchable
          searchLabel={COPY.SEARCH}
          noResultsMessage={COPY.NO_MATCHES}
          onChange={(value) => {
            setSourceId(value);
            setSource(null);
            setDetailError(null);
          }}
        />
      </div>
      <fieldset className="importFields">
        <legend>{COPY.FIELDS}</legend>
        {IMPORT_GROUP_KEYS.map((group) => (
          <Toggle key={group} checked={selection[group]} onChange={(event) => {
            setSelection((current) => ({ ...current, [group]: event.target.checked }));
          }}>{COPY.GROUPS[group]}</Toggle>
        ))}
      </fieldset>
      <div className="sourceStatus" role="status">
        <span className="statusPlaceholder" aria-hidden="true">{COPY.LOADING}</span>
        {sourceId && !selectedSource && !detailError && <span>{COPY.LOADING}</span>}
      </div>
      <SubmissionSummary draft={preview} options={options} />
    </ConfirmDialog>
  );
};