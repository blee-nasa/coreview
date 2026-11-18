import { Download, FileStack, OctagonAlert, ShieldX } from "lucide-react";
import { Button } from "@components/Button";
import { DataTable, type DataTableColumn } from "@components/DataTable";
import { Notice } from "@components/Notice";
import { Tooltip } from "@components/Tooltip";
import { VersionTagBadge } from "@components/VersionTagBadge";
import { formatDateTime, railsUrl, type DocumentDetail, type Revision, type VersionTag } from "@services";
import { DocumentSection } from "../DocumentSection";
import { VersionTagPicker } from "../VersionTagPicker";
import DOCUMENT_CONFIG from "../DocumentPage.json";
import "./RevisionsCard.css";

const COPY = DOCUMENT_CONFIG.REVISIONS;

const FileLink = ({ file, label }: { file: Revision["content"]; label: string }) => file && (
  <a href={railsUrl(file.path)} title={file.name} aria-label={`${COPY.DOWNLOAD_PREFIX}${label}: ${file.name}`}>
    <Download size={14} aria-hidden="true" />
    {label}
  </a>
);

interface RevisionsCardProps {
  detail: DocumentDetail | null;
  /** Revision whose tag is saving. */
  taggingId: number | null;
  onTag: (revision: Revision, tag: VersionTag | null) => void;
  onRedact: () => void;
}

export const RevisionsCard = ({ detail, taggingId, onTag, onRedact }: RevisionsCardProps) => {
  const revisions = detail?.revisions ?? null;
  const hasFiles = !!revisions?.some(({ content, notes }) => content || notes);
  const showTags = !!revisions?.some(({ canTag, versionTag }) => canTag || versionTag);

  const columns: DataTableColumn<Revision>[] = [
    { key: "label", header: COPY.UPLOADED_BY, render: ({ label }) => label || COPY.UNKNOWN_UPLOADER, wrap: true },
    { key: "uploadedAt", header: COPY.UPLOADED_AT, render: ({ uploadedAt }) => formatDateTime(uploadedAt) },
    ...(showTags ? [{
      key: "versionTag",
      header: COPY.VERSION_TAG,
      skeleton: "pill" as const,
      render: (revision: Revision) => revision.canTag ? (
        <VersionTagPicker
          tag={revision.versionTag}
          busy={taggingId === revision.id}
          onChange={(tag) => onTag(revision, tag)}
        />
      ) : revision.versionTag && <VersionTagBadge tag={revision.versionTag} />,
    }] : []),
    {
      key: "files",
      header: COPY.FILES,
      render: ({ content, notes }) => content || notes ? (
        <span className="fileLinks">
          <FileLink file={content} label={COPY.CONTENT} />
          <FileLink file={notes} label={COPY.NOTES} />
        </span>
      ) : <span className="unavailable">{COPY.NO_FILES}</span>,
    },
  ];

  return (
    <DocumentSection className="RevisionsCard" title={COPY.HEADING} icon={FileStack} count={revisions?.length}>
      {revisions && revisions.length > 0 && !hasFiles && (
        <Notice message={COPY.ALL_REDACTED} icon={OctagonAlert} variant="info" />
      )}
      <DataTable
        label={COPY.HEADING}
        loadingLabel={COPY.LOADING}
        columns={columns}
        rows={revisions}
        rowKey={({ id }) => id}
        empty={COPY.EMPTY}
        skeletonRows={2}
      />
      {detail?.canRedact && (
        <div className="footer">
          {hasFiles ? (
            <Button variant="destructive" onClick={onRedact}>
              <ShieldX size={16} aria-hidden="true" />
              {COPY.REDACT}
            </Button>
          ) : (
            <Tooltip message={COPY.ALREADY_REDACTED}>
              <Button variant="destructive" disabled>
                <ShieldX size={16} aria-hidden="true" />
                {COPY.REDACT}
              </Button>
            </Tooltip>
          )}
        </div>
      )}
    </DocumentSection>
  );
};
