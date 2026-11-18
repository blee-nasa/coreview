import { useId, type ReactNode } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { Card } from "@components/Card";
import { DocumentTable, DocumentTableSkeleton, type DeletableDocument, type DocumentField, type DocumentHighlights } from "@components/DocumentTable";
import { EmptyState } from "@components/EmptyState";
import { SectionHeading } from "@components/SectionHeading";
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
  matchHighlights?: ReadonlyMap<number, DocumentHighlights>;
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
  matchHighlights,
  children,
}: DashboardSectionProps) => {
  const headingId = useId();
  const heading = (
    <SectionHeading id={headingId} level={subsection ? 3 : 2} icon={Icon} count={docs?.length}>
      {title}
    </SectionHeading>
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
          <DocumentTable docs={docs} fields={fields} onDelete={onDelete} deletingId={deletingId} compact={compact} matchHighlights={matchHighlights} />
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
