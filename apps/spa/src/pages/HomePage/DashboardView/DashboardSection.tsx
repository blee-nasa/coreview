import { useId, type ReactNode } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { Card } from "@components/Card";
import { DocumentTable, DocumentTableSkeleton, type DeletableDocument, type DocumentField } from "@components/DocumentTable";
import { EmptyState } from "@components/EmptyState";
import type { DashboardDocument } from "@services";

interface DashboardSectionProps {
  title: string;
  icon: LucideIcon;
  fields: DocumentField[];
  /** `null` while the dashboard loads. */
  docs: DashboardDocument[] | null;
  compact: boolean;
  empty?: ReactNode;
  subsection?: boolean;
  onDelete?: (document: DeletableDocument) => void;
  deletingId?: number | null;
  children?: ReactNode;
}

export const DashboardSection = ({
  title,
  icon: Icon,
  fields,
  docs,
  compact,
  empty,
  subsection = false,
  onDelete,
  deletingId,
  children,
}: DashboardSectionProps) => {
  const headingId = useId();
  const Heading = subsection ? "h3" : "h2";
  const heading = (
    <Heading id={headingId}>
      <Icon className="headingIcon" aria-hidden="true" />
      <span>{title}</span>
      {docs && <span className="count">{docs.length}</span>}
    </Heading>
  );

  const body = !docs ? (
    <>
      {heading}
      <Card>
        <DocumentTableSkeleton fields={fields} />
      </Card>
    </>
  ) : compact && docs.length === 0 ? heading : (
    <details className="tableDisclosure" open>
      <summary>
        {heading}
        <ChevronDown className="disclosureIcon" aria-hidden="true" />
      </summary>
      {docs.length > 0 ? (
        <Card>
          <DocumentTable docs={docs} fields={fields} onDelete={onDelete} deletingId={deletingId} compact={compact} />
        </Card>
      ) : (
        <Card className="emptyMessage">
          <EmptyState icon={Icon}>{empty}</EmptyState>
        </Card>
      )}
    </details>
  );

  return subsection ? (
    <div className="subsection">{body}{children}</div>
  ) : (
    <section aria-labelledby={headingId}>{body}{children}</section>
  );
};
