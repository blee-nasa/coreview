import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowDown, ArrowUp, ArrowUpDown, Download, Eye, Trash2, UserPlus } from "lucide-react";
import { cx, railsUrl, type ArchiveDocument, type DashboardDocument, type DocumentSummary } from "@services";
import { badgeFor } from "@components/Badge";
import { DocumentRoleBadge } from "@components/DocumentRoleBadge";
import { DocumentStatusBadge } from "@components/DocumentStatusBadge";
import { DOCUMENT_TYPE_BADGES, DocumentTypeBadge } from "@components/DocumentTypeBadge";
import { DocumentIcon } from "@components/DocumentIcon";

import "@components/DataTable";
import "./DocumentTable.css";

const FIELD_LABELS = {
  stage: " ",
  title: "Title",
  authors: "Author(s)",
  category: "Type",
  contact: "Point of Contact",
  subject: "Subject",
  lastRevised: "Last Revised",
  completedOn: "Completed",
  dueDate: "Due Date",
  submittedOn: "Submitted",
  roles: "Your Role(s)",
  delete: " ",
  assignment: " ",
  file: " ",
  form: " ",
};

const FIELD_LABELS_COMPACT = {
  ...FIELD_LABELS,
  category: " ",
};

const ACTION_FIELDS: DocumentField[] = ["delete", "assignment", "file", "form"];
const cellClass = (field: DocumentField) => ACTION_FIELDS.includes(field) ? `${field} action` : field;

export type DocumentField = keyof typeof FIELD_LABELS;
export type DeletableDocument = DashboardDocument | ArchiveDocument;
export type DocumentHighlights = Partial<Record<DocumentField, (readonly [number, number])[]>>;

interface DocumentTableProps {
  docs?: (DocumentSummary | DashboardDocument | ArchiveDocument)[];
  fields?: DocumentField[];
  onDelete?: (document: DeletableDocument) => void;
  deletingId?: number | null;
  highlights?: Partial<Record<DocumentField, string>>;
  matchHighlights?: ReadonlyMap<number, DocumentHighlights>;
  compact?: boolean;
}

const DEFAULT_FIELDS: DocumentField[] = ["title", "authors"];

export const displayFieldsFor = (fields: DocumentField[], compact: boolean) => {
  if (!compact || !fields.includes("category") || !fields.includes("title")) return fields;
  const reordered: DocumentField[] = fields.filter((field) => field !== "category");
  reordered.splice(reordered.indexOf("title"), 0, "category");
  return reordered;
};

export const DocumentTable = ({ docs = [], fields = DEFAULT_FIELDS, onDelete, deletingId, highlights = {}, matchHighlights, compact = false }: DocumentTableProps) => {
  const navigate = useNavigate();
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null);
  const displayFields = displayFieldsFor(fields, compact);
  const sortedDocs = sortDirection
    ? [...docs].sort((first, second) => first.title.localeCompare(second.title) * (sortDirection === "asc" ? 1 : -1))
    : docs;
  const SortIcon = sortDirection === "asc" ? ArrowUp : sortDirection === "desc" ? ArrowDown : ArrowUpDown;

  const highlightText = (text: string, field: DocumentField, id: number) => {
    const ranges = matchHighlights?.get(id)?.[field];
    if (ranges?.length) {
      const parts = [];
      let cursor = 0;
      for (const [start, end] of [...ranges].sort(([first], [second]) => first - second)) {
        if (end < cursor) continue;
        const from = Math.max(start, cursor);
        if (from > cursor) parts.push(text.slice(cursor, from));
        parts.push(<mark key={from}>{text.slice(from, end + 1)}</mark>);
        cursor = end + 1;
      }
      parts.push(text.slice(cursor));
      return parts;
    }
    const term = highlights[field]?.trim();
    if (!term) return text;
    const pattern = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return text.split(pattern).map((part, index) => index % 2 === 1 ? <mark key={index}>{part}</mark> : part);
  };

  const clipText = (text: string, field: DocumentField, id: number) => (
    <span className="clip" title={text}>{highlightText(text, field, id)}</span>
  );

  const renderField = (document: DocumentSummary | DashboardDocument | ArchiveDocument, field: DocumentField) => {
    const details = "stage" in document ? document : null;
    const archived = "completedOn" in document ? document : null;
    const deletable = details ?? archived;
    const category = "category" in document ? document.category : null;
    const typeLabel = category ? badgeFor(DOCUMENT_TYPE_BADGES, category).text : "Unknown";
    const matched = matchHighlights?.get(document.id);

    switch (field) {
      case "stage":
        return matched?.stage?.length
          ? <mark><DocumentStatusBadge status={details?.stage} compact={compact} /></mark>
          : <DocumentStatusBadge status={details?.stage} compact={compact} />;
      case "category": {
        const highlighted = matched?.category?.length || (category && category === highlights.category);
        if (compact) {
          const IconBox = highlighted ? "mark" : "span";
          return (
            <IconBox className="iconBox">
              <DocumentIcon type={category} aria-label={typeLabel} title={typeLabel} />
            </IconBox>
          );
        }
        return highlighted
          ? <mark><DocumentTypeBadge type={category} /></mark>
          : <DocumentTypeBadge type={category} />;
      }
      case "contact":
        return clipText(("contact" in document && document.contact) || "-", field, document.id);
      case "subject":
        return clipText(("subject" in document && document.subject) || "-", field, document.id);
      case "completedOn":
        return archived?.completedOn || "-";
      case "file":
        return archived?.downloadPath ? (
          <span className="fileLinks">
            {archived.viewPath && (
              <a
                className="iconBox iconAction"
                href={railsUrl(archived.viewPath)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${document.title} (${archived.fileType})`}
                title={`View ${archived.fileType}`}
              >
                <Eye size={16} aria-hidden="true" />
              </a>
            )}
            <a
              className="iconBox iconAction"
              href={railsUrl(archived.downloadPath)}
              aria-label={`Download ${document.title} (${archived.fileType})`}
              title={`Download ${archived.fileType}`}
            >
              <Download size={16} aria-hidden="true" />
            </a>
          </span>
        ) : null;
      case "form":
        return archived?.formPath ? (
          <span className="fileLinks">
            <a
              className="iconBox iconAction"
              href={railsUrl(archived.formPath)}
              aria-label={`Download NF1915 form for ${document.title}`}
              title="Download NF1915 form"
            >
              <Download size={16} aria-hidden="true" />
            </a>
          </span>
        ) : null;
      case "roles": {
        const roles = details?.roles.split(",").map((role) => role.trim()).filter(Boolean) || [];
        return roles.length > 0 ? (
          <span className="roleBadges">
            {roles.map((role) => <DocumentRoleBadge key={role} role={role} compact={compact} />)}
          </span>
        ) : "-";
      }
      case "title":
        return (
          <div className="titleContent">
            {!compact && <DocumentIcon type={category} aria-label={typeLabel} title={typeLabel} />}
            <span title={compact ? document.title : undefined}>{highlightText(document.title, field, document.id)}</span>
          </div>
        );
      case "authors":
        return clipText(document.authors.map((author) => author.name).filter(Boolean).join(", "), field, document.id);
      case "delete":
        return deletable?.canDelete && onDelete ? (
          <button
            type="button"
            className="iconBox iconAction delete"
            aria-label={`Delete ${document.title}`}
            title={`Delete ${document.title}`}
            disabled={deletingId != null}
            aria-busy={deletingId === document.id}
            onClick={() => onDelete(deletable)}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        ) : null;
      case "assignment":
        return details?.assignmentPath ? (
          <Link
            className="iconBox iconAction assign"
            to={`/assign?document=${document.id}`}
            aria-label={`Assign reviewers for ${document.title}`}
            title="Assign reviewers"
          >
            <UserPlus size={16} aria-hidden="true" />
          </Link>
        ) : null;
      default:
        return details?.[field] || "-";
    }
  };

  const fieldLabels = compact ? FIELD_LABELS_COMPACT : FIELD_LABELS;

  return (
    <div className={cx("DataTable DocumentTable", compact && "compact")} tabIndex={0} role="region" aria-label="Documents">
      <table>
        <thead>
          <tr>
            {displayFields.map((field) => (
              <th key={field} scope="col" className={cellClass(field)} aria-sort={field === "title" ? (sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : "none") : undefined}>
                {field === "title" ? (
                  <button type="button" className="sort" title="Sort by title" onClick={() => setSortDirection(sortDirection === "asc" ? "desc" : "asc")}>
                    Title <SortIcon size={14} aria-hidden="true" />
                  </button>
                ) : fieldLabels[field]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedDocs.length === 0 ? (
            <tr><td colSpan={displayFields.length}>No documents found.</td></tr>
          ) : sortedDocs.map((document) => {
            const path = "canView" in document && document.canView ? `/documents/${document.id}` : null;
            return (
              <tr
                key={document.id}
                className={path ? "clickable" : undefined}
                tabIndex={path ? 0 : undefined}
                aria-label={path ? `Open ${document.title}` : undefined}
                onClick={path ? () => navigate(path) : undefined}
                onKeyDown={path ? (event) => {
                  if (event.key === "Enter" && event.target === event.currentTarget) {
                    event.preventDefault();
                    navigate(path);
                  }
                } : undefined}
              >
                {displayFields.map((field) => (
                  <td
                    key={field}
                    className={cellClass(field)}
                    onClick={ACTION_FIELDS.includes(field) ? (event) => event.stopPropagation() : undefined}
                    onKeyDown={ACTION_FIELDS.includes(field) ? (event) => event.stopPropagation() : undefined}
                  >
                    {renderField(document, field)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
