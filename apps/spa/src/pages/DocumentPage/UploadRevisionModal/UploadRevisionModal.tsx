import { useState } from "react";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { FileDrop } from "@components/FileDrop";
import { TextArea } from "@components/TextArea";
import type { DocumentDetail, RevisionUpload } from "@services";
import DOCUMENT_CONFIG from "../DocumentPage.json";
import "./UploadRevisionModal.css";

const COPY = DOCUMENT_CONFIG.UPLOAD_DIALOG;
const ERROR_PLACEHOLDER = [COPY.FILE_REQUIRED, COPY.ERROR].reduce((longest, text) => text.length > longest.length ? text : longest);

type RevisionTarget = NonNullable<DocumentDetail["revisionTarget"]>;

interface UploadRevisionModalProps {
  target: RevisionTarget;
  busy: boolean;
  error: string | null;
  onConfirm: (upload: RevisionUpload) => void;
  onCancel: () => void;
}

export const UploadRevisionModal = ({ target, busy, error, onConfirm, onCancel }: UploadRevisionModalProps) => {
  const [content, setContent] = useState<File | null>(null);
  const [notes, setNotes] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [missingFile, setMissingFile] = useState(false);
  const messageHint = (COPY.MESSAGE_HINTS as Partial<Record<RevisionTarget, string>>)[target];

  const chooseFile = (setFile: (file: File | null) => void) => (file: File | null) => {
    setFile(file);
    if (file) setMissingFile(false);
  };

  return (
    <ConfirmDialog
      title={DOCUMENT_CONFIG.ACTIONS.UPLOAD[target]}
      role="dialog"
      confirmVariant="primary"
      confirmLabel={COPY.CONFIRM}
      cancelLabel={COPY.CANCEL}
      busyLabel={COPY.BUSY}
      busy={busy}
      error={missingFile ? COPY.FILE_REQUIRED : error}
      reserveErrorSpace
      errorPlaceholder={ERROR_PLACEHOLDER}
      onConfirm={() => {
        if (!content && !notes) {
          setMissingFile(true);
          return;
        }
        onConfirm({ content, notes, message: messageHint ? message : "" });
      }}
      onCancel={onCancel}
    >
      <div className="UploadRevisionModal">
        <p className="hint">{COPY.HINT}</p>
        <FileDrop
          label={COPY.CONTENT}
          prompt={COPY.PROMPT}
          clearLabel={COPY.CLEAR_CONTENT}
          file={content}
          disabled={busy}
          isValid={missingFile ? false : undefined}
          onChange={chooseFile(setContent)}
        />
        <FileDrop
          label={COPY.NOTES}
          prompt={COPY.PROMPT}
          clearLabel={COPY.CLEAR_NOTES}
          file={notes}
          disabled={busy}
          isValid={missingFile ? false : undefined}
          onChange={chooseFile(setNotes)}
        />
        {messageHint && (
          <div>
            <TextArea label={COPY.MESSAGE} value={message} rows={3} disabled={busy} onChange={(event) => setMessage(event.target.value)} />
            <p className="hint">{messageHint}</p>
          </div>
        )}
      </div>
    </ConfirmDialog>
  );
};
