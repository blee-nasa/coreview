import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Trash2, UserPlus } from "lucide-react";
import { railsUrl, type DashboardDocument, type DocumentSummary } from "@services";
import { DocumentRoleBadge } from "@components/DocumentRoleBadge";
import { DocumentStatusBadge } from "@components/DocumentStatusBadge";
import { DocumentTypeBadge } from "@components/DocumentTypeBadge";
import { DocumentIcon } from "@components/DocumentIcon";

import "./DocumentTable.css";

const FIELD_LABELS = {
  stage: " ",
  title: "Title",
  authors: "Author(s)",
  category: "Type",
  contact: "Point of Contact",
  lastRevised: "Last Revised",
  dueDate: "Due Date",
  submittedOn: "Submitted",
  roles: "Your Role(s)",
  delete: " ",
  assignment: " ",
};

export type DocumentField = keyof typeof FIELD_LABELS;

interface DocumentTableProps {
  docs?: (DocumentSummary | DashboardDocument)[];
  fields?: DocumentField[];
  onDelete?: (document: DashboardDocument) => void;
  deletingId?: number | null;
}

const DEFAULT_FIELDS: DocumentField[] = ["title", "authors"];

export const DocumentTable = ({ docs = [], fields = DEFAULT_FIELDS, onDelete, deletingId }: DocumentTableProps) => {
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null);
  const sortedDocs = sortDirection
    ? [...docs].sort((first, second) => first.title.localeCompare(second.title) * (sortDirection === "asc" ? 1 : -1))
    : docs;
  const SortIcon = sortDirection === "asc" ? ArrowUp : sortDirection === "desc" ? ArrowDown : ArrowUpDown;

  const renderField = (document: DocumentSummary | DashboardDocument, field: DocumentField) => {
    const details = "stage" in document ? document : null;
    switch (field) {
      case "stage":
        return <DocumentStatusBadge status={details?.stage} />;
      case "category":
        return <DocumentTypeBadge type={details?.category} />;
      case "roles": {
        const roles = details?.roles.split(",").map((role) => role.trim()).filter(Boolean) || [];
        return roles.length > 0 ? (
          <span className="roleBadges">
            {roles.map((role) => <DocumentRoleBadge key={role} role={role} />)}
          </span>
        ) : "-";
      }
      case "title":
        return (
          <div className="titleContent">
            <DocumentIcon type={details?.category} />
            <span>{document.title}</span>
          </div>
        );
      case "authors":
        return document.authors.map((author) => author.name).filter(Boolean).join(", ");
      case "delete":
        return details?.canDelete && onDelete ? (
          <button
            type="button"
            className="delete"
            aria-label={`Delete ${document.title}`}
            title={`Delete ${document.title}`}
            disabled={deletingId != null}
            aria-busy={deletingId === document.id}
            onClick={() => onDelete(details)}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        ) : null;
      case "assignment":
        return details?.assignmentPath ? (
          <a
            href={railsUrl(details.assignmentPath)}
            aria-label={`Assign reviewers for ${document.title}`}
            title="Assign reviewers"
          >
            <UserPlus size={16} aria-hidden="true" />
          </a>
        ) : null;
      default:
        return details?.[field] || "-";
    }
  };

  return (
    <div className="DocumentTable" tabIndex={0} role="region" aria-label="Documents">
      <table>
        <thead>
          <tr>
            {fields.map((field) => (
              <th key={field} scope="col" aria-sort={field === "title" ? (sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : "none") : undefined}>
                {field === "title" ? (
                  <button type="button" className="sort" title="Sort by title" onClick={() => setSortDirection(sortDirection === "asc" ? "desc" : "asc")}>
                    Title <SortIcon size={14} aria-hidden="true" />
                  </button>
                ) : FIELD_LABELS[field]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedDocs.length === 0 ? (
            <tr><td colSpan={fields.length}>No documents found.</td></tr>
          ) : sortedDocs.map((document) => {
            const path = "documentPath" in document ? document.documentPath : null;
            const href = path ? railsUrl(path) : null;
            return (
              <tr
                key={document.id}
                className={href ? "clickable" : undefined}
                tabIndex={href ? 0 : undefined}
                aria-label={href ? `Open ${document.title}` : undefined}
                onClick={href ? () => window.location.assign(href) : undefined}
                onKeyDown={href ? (event) => {
                  if (event.key === "Enter" && event.target === event.currentTarget) {
                    event.preventDefault();
                    window.location.assign(href);
                  }
                } : undefined}
              >
                {fields.map((field) => (
                  <td
                    key={field}
                    className={field}
                    onClick={field === "delete" || field === "assignment" ? (event) => event.stopPropagation() : undefined}
                    onKeyDown={field === "delete" || field === "assignment" ? (event) => event.stopPropagation() : undefined}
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
