import { DataTable, type DataTableColumn } from "@components/DataTable";
import { Skeleton } from "@components/Skeleton";
import { cx } from "@services";
import { displayFieldsFor, type DocumentField } from "./DocumentTable";
import "./DocumentTable.css";
import "./DocumentTableSkeleton.css";

interface DocumentTableSkeletonProps {
  fields?: DocumentField[];
  rows?: number;
  compact?: boolean;
}

const DEFAULT_FIELDS: DocumentField[] = ["title", "authors"];
const BADGE_FIELDS: DocumentField[] = ["stage", "category", "roles"];

export const DocumentTableSkeleton = ({ fields = DEFAULT_FIELDS, rows = 3, compact = false }: DocumentTableSkeletonProps) => {
  const columns: DataTableColumn<never>[] = displayFieldsFor(fields, compact).map((field) => ({
    key: field,
    header: compact && field === "category" ? null : <Skeleton />,
    render: () => null,
    skeleton: BADGE_FIELDS.includes(field) && !(compact && field === "category") ? "pill" : "line",
  }));
  return (
    <DataTable
      className={cx("DocumentTable DocumentTableSkeleton", compact && "compact")}
      label="Documents"
      loadingLabel="Loading documents"
      columns={columns}
      rows={null}
      rowKey={() => 0}
      skeletonRows={rows}
    />
  );
};
