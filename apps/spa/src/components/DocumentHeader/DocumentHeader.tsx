import type { ReactNode } from "react";
import { DocumentIcon } from "@components/DocumentIcon";
import { Skeleton } from "@components/Skeleton";
import { cx } from "@services";
import "./DocumentHeader.css";

interface DocumentHeaderProps {
  className?: string;
  level?: 1 | 2 | 3;
  /** Document type value, which picks the title icon. */
  category?: string | null;
  typeLabel?: string | null;
  subject?: string | null;
  title?: string | null;
  authors?: string[];
  /** Muted text shown in place of each missing value; missing values without one are omitted. */
  missing?: { type?: string; subject?: string; title?: string; authors?: string };
  loading?: boolean;
  /** Rendered below the authors, such as badges. */
  children?: ReactNode;
}

const Value = ({ value, missing, className }: { value?: string | null; missing?: string; className?: string }) => {
  if (value) return <span className={className}>{value}</span>;
  return missing ? <span className={cx(className, "missing")}>{missing}</span> : null;
};

export const DocumentHeader = ({
  className,
  level = 1,
  category,
  typeLabel,
  subject,
  title,
  authors = [],
  missing = {},
  loading = false,
  children,
}: DocumentHeaderProps) => {
  const Heading = `h${level}` as "h1" | "h2" | "h3";
  const authorNames = authors.map((name) => name.trim()).filter(Boolean).join(", ");

  if (loading) {
    return (
      <header className={cx("DocumentHeader", "loading", className)} aria-busy="true">
        <Skeleton width="12rem" />
        <Heading><Skeleton className="title" width="60%" /></Heading>
        <Skeleton width="20rem" />
        {children}
      </header>
    );
  }

  return (
    <header className={cx("DocumentHeader", className)}>
      {(typeLabel || subject || missing.type || missing.subject) && (
        <p className="meta">
          <Value value={typeLabel} missing={missing.type} />
          {(typeLabel || missing.type) && (subject || missing.subject) && <span aria-hidden="true">•</span>}
          <Value value={subject} missing={missing.subject} />
        </p>
      )}
      <Heading>
        <DocumentIcon type={category} size={level === 1 ? 24 : 20} />
        <Value value={title?.trim()} missing={missing.title} />
      </Heading>
      <Value className="authors" value={authorNames} missing={missing.authors} />
      {children}
    </header>
  );
};
