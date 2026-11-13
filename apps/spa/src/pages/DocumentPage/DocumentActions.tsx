import { CircleCheck, FileDown, PencilLine, Trash2, Upload, UserPlus } from "lucide-react";
import { Button } from "@components/Button";
import { Link } from "@components/Link";
import { railsUrl, type DocumentDetail } from "@services";
import DOCUMENT_CONFIG from "./DocumentPage.json";

const COPY = DOCUMENT_CONFIG.ACTIONS;

interface DocumentActionsProps {
  detail: DocumentDetail;
  onApprove: () => void;
  onUpload: () => void;
  onDelete: () => void;
}

/** Shows only the actions the server says the user may take. */
export const DocumentActions = ({ detail, onApprove, onUpload, onDelete }: DocumentActionsProps) => (
  <div className="actions" role="group" aria-label={COPY.LABEL}>
    {detail.approveAction && (
      <Button onClick={onApprove}>
        <CircleCheck size={16} aria-hidden="true" />
        {COPY.APPROVE[detail.approveAction]}
      </Button>
    )}
    {detail.revisionTarget && (
      <Button variant={detail.approveAction ? "secondary" : "primary"} onClick={onUpload}>
        <Upload size={16} aria-hidden="true" />
        {COPY.UPLOAD[detail.revisionTarget]}
      </Button>
    )}
    {detail.canEdit && (
      <Link to={`/documents/${detail.id}/edit`} variant="secondary">
        <PencilLine size={16} aria-hidden="true" />
        {COPY.EDIT}
      </Link>
    )}
    {detail.assignmentPath && (
      <Link to={railsUrl(detail.assignmentPath)} variant="secondary">
        <UserPlus size={16} aria-hidden="true" />
        {COPY.ASSIGN}
      </Link>
    )}
    {detail.formPath && (
      <Link to={railsUrl(detail.formPath)} variant="secondary">
        <FileDown size={16} aria-hidden="true" />
        {COPY.FORM}
      </Link>
    )}
    {detail.canDelete && (
      <Button variant="destructive" onClick={onDelete}>
        <Trash2 size={16} aria-hidden="true" />
        {COPY.DELETE}
      </Button>
    )}
  </div>
);
