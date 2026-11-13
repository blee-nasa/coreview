import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { Info } from "lucide-react";
import { badgeFor } from "@components/Badge";
import { useDocumentDeletion } from "@components/DeleteDocumentModal";
import { DocumentHeader } from "@components/DocumentHeader";
import { DocumentStatusBadge } from "@components/DocumentStatusBadge";
import { DOCUMENT_TYPE_BADGES } from "@components/DocumentTypeBadge";
import { NotFound } from "@components/NotFound";
import { Notice } from "@components/Notice";
import { useCache, useDialogAction, useLoadFailure, useSessionExpiration, useToasts } from "@contexts";
import {
  approveDocument,
  documentCacheKey,
  getDocument,
  HttpError,
  isUnauthorized,
  redactDocument,
  tagRevision,
  uploadRevision,
  type DocumentDetail,
  type DocumentMutation,
  type Revision,
  type RevisionUpload,
  type VersionTag,
} from "@services";
import { ApproveDialog } from "./ApproveDialog";
import { AuthorsCard } from "./AuthorsCard";
import { DetailsCard } from "./DetailsCard";
import { DocumentActions } from "./DocumentActions";
import { RedactDialog } from "./RedactDialog";
import { ReviewersCard } from "./ReviewersCard";
import { RevisionsCard } from "./RevisionsCard";
import { TimelineCard } from "./TimelineCard";
import { UploadRevisionModal } from "./UploadRevisionModal";
import DOCUMENT_CONFIG from "./DocumentPage.json";
import "./DocumentPage.css";

const COPY = DOCUMENT_CONFIG.PAGE;

const typeLabel = ({ category, otherDocType }: DocumentDetail) =>
  category === "Other" && otherDocType ? otherDocType : category && badgeFor(DOCUMENT_TYPE_BADGES, category).text;

const subjectLabel = ({ subject, otherSubject }: DocumentDetail) =>
  subject && otherSubject ? `${subject}${COPY.OTHER_SUBJECT_SEPARATOR}${otherSubject}` : subject;

const withVersionTag = (detail: DocumentDetail, revisionId: number, versionTag: VersionTag | null): DocumentDetail => ({
  ...detail,
  revisions: detail.revisions.map((revision) => revision.id === revisionId ? { ...revision, versionTag } : revision),
});

export const DocumentPage = () => {
  const id = Number(useParams().id);
  const validId = Number.isInteger(id) && id > 0;
  const cacheKey = documentCacheKey(id);
  const cache = useCache();
  const navigate = useNavigate();
  const { key: navigationKey } = useLocation();
  const { addToast } = useToasts();
  const expireSession = useSessionExpiration();
  const { attempt, reportLoadFailure } = useLoadFailure(COPY.LOAD_ERROR, COPY.RETRY);
  const [detail, setDetail] = useState<DocumentDetail | null>(() => cache.get<DocumentDetail>(cacheKey) ?? null);
  const [notFound, setNotFound] = useState(!validId);
  const [taggingId, setTaggingId] = useState<number | null>(null);
  const approval = useDialogAction(DOCUMENT_CONFIG.APPROVE_DIALOG.ERROR);
  const upload = useDialogAction(DOCUMENT_CONFIG.UPLOAD_DIALOG.ERROR);
  const redaction = useDialogAction(DOCUMENT_CONFIG.REDACT_DIALOG.ERROR);
  const listPath = detail?.stage === "Completed" ? "/archive" : "/active";

  const leave = () => {
    cache.set(cacheKey, undefined);
    navigate(listPath);
  };

  const { requestDelete, cancelDelete, deleteModal } = useDocumentDeletion(detail?.csrfToken, leave);

  useEffect(() => {
    if (!validId) return;
    const controller = new AbortController();
    let dismissErrorToast: (() => void) | undefined;
    setDetail(cache.get<DocumentDetail>(cacheKey) ?? null);
    setNotFound(false);
    cancelDelete();
    getDocument(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDetail(data);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error instanceof HttpError && error.status === 404) setNotFound(true);
        else dismissErrorToast = reportLoadFailure(error);
      });
    return () => {
      controller.abort();
      dismissErrorToast?.();
    };
  }, [cache, cacheKey, id, validId, attempt, navigationKey, reportLoadFailure, cancelDelete]);

  useEffect(() => {
    if (detail) cache.set(cacheKey, detail);
  }, [cache, cacheKey, detail]);

  const applyMutation = ({ notice, document }: DocumentMutation) => {
    if (notice) addToast("success", notice);
    if (document) setDetail(document);
    else leave();
  };

  const confirmApprove = () => detail && approval.run(async () => {
    applyMutation(await approveDocument(detail.id, detail.csrfToken));
  });

  const confirmUpload = (revision: RevisionUpload) => detail && upload.run(async () => {
    applyMutation(await uploadRevision(detail.id, revision, detail.csrfToken));
  });

  const confirmRedact = () => detail && redaction.run(async () => {
    applyMutation(await redactDocument(detail.id, detail.csrfToken));
  });

  const changeVersionTag = async (revision: Revision, tag: VersionTag | null) => {
    if (!detail || taggingId !== null) return;
    setTaggingId(revision.id);
    setDetail(withVersionTag(detail, revision.id, tag));
    try {
      const { document } = await tagRevision(detail.id, revision.id, tag, detail.csrfToken);
      if (document) setDetail(document);
    } catch (error) {
      setDetail((current) => current && withVersionTag(current, revision.id, revision.versionTag));
      if (isUnauthorized(error)) expireSession();
      else addToast("error", error instanceof Error && error.message ? error.message : DOCUMENT_CONFIG.VERSION_TAG.ERROR);
    } finally {
      setTaggingId(null);
    }
  };

  if (notFound) return <NotFound />;

  return (
    <div className="DocumentPage">
      <div className="top">
        <DocumentHeader
          loading={!detail}
          category={detail?.category}
          typeLabel={detail && typeLabel(detail)}
          subject={detail && subjectLabel(detail)}
          title={detail?.title}
          authors={detail?.authors.map(({ name }) => name ?? "")}
        >
          {detail && <DocumentStatusBadge status={detail.stage} />}
        </DocumentHeader>
        {detail && (
          <DocumentActions
            detail={detail}
            onApprove={() => approval.open(true)}
            onUpload={() => upload.open(true)}
            onDelete={() => requestDelete(detail)}
          />
        )}
      </div>
      {detail?.reviewNotice && (
        <Notice message={DOCUMENT_CONFIG.REVIEW_NOTICES[detail.reviewNotice]} icon={Info} variant="info" />
      )}
      <div className="columns">
        <div className="column">
          <DetailsCard detail={detail} />
          <ReviewersCard detail={detail} />
        </div>
        <div className="column">
          <TimelineCard detail={detail} />
          <AuthorsCard detail={detail} />
        </div>
      </div>
      <RevisionsCard detail={detail} taggingId={taggingId} onTag={changeVersionTag} onRedact={() => redaction.open(true)} />
      {detail?.approveAction && approval.target && (
        <ApproveDialog
          action={detail.approveAction}
          title={detail.title}
          busy={approval.busy}
          error={approval.error}
          onConfirm={confirmApprove}
          onCancel={approval.close}
        />
      )}
      {detail?.revisionTarget && upload.target && (
        <UploadRevisionModal
          target={detail.revisionTarget}
          busy={upload.busy}
          error={upload.error}
          onConfirm={confirmUpload}
          onCancel={upload.close}
        />
      )}
      {detail && redaction.target && (
        <RedactDialog
          title={detail.title}
          busy={redaction.busy}
          error={redaction.error}
          onConfirm={confirmRedact}
          onCancel={redaction.close}
        />
      )}
      {deleteModal}
    </div>
  );
};
