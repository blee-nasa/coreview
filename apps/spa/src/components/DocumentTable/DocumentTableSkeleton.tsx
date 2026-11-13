import { DataTable, type DataTableColumn } from "@components/DataTable";
import { Skeleton } from "@components/Skeleton";
import type { DocumentField } from "./DocumentTable";
import "./DocumentTable.css";
import "./DocumentTableSkeleton.css";

interface DocumentTableSkeletonProps {
  fields?: DocumentField[];
  rows?: number;
}

const DEFAULT_FIELDS: DocumentField[] = ["title", "authors"];
const BADGE_FIELDS: DocumentField[] = ["stage", "category", "roles"];

export const DocumentTableSkeleton = ({ fields = DEFAULT_FIELDS, rows = 3 }: DocumentTableSkeletonProps) => {
  const columns: DataTableColumn<never>[] = fields.map((field) => ({
    key: field,
    header: <Skeleton />,
    render: () => null,
    skeleton: BADGE_FIELDS.includes(field) ? "pill" : "line",
  }));
  return (
    <DataTable
      className="DocumentTable DocumentTableSkeleton"
      label="Documents"
      loadingLabel="Loading documents"
      columns={columns}
      rows={null}
      rowKey={() => 0}
      skeletonRows={rows}
    />
  );
};
