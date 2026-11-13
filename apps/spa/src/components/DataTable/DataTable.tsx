import type { Key, ReactNode } from "react";
import { Skeleton } from "@components/Skeleton";
import { cx } from "@services";
import "./DataTable.css";

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  /** Lets the column wrap; other columns stay on one line. */
  wrap?: boolean;
  /** Placeholder shape while loading; use `pill` for badge columns. */
  skeleton?: "line" | "pill";
}

interface DataTableProps<T> {
  className?: string;
  /** Accessible name of the table region. */
  label: string;
  columns: DataTableColumn<T>[];
  /** `null` while loading, which shows placeholder rows. */
  rows: T[] | null;
  rowKey: (row: T) => Key;
  empty?: ReactNode;
  loadingLabel?: string;
  skeletonRows?: number;
}

export const DataTable = <T,>({
  className,
  label,
  columns,
  rows,
  rowKey,
  empty,
  loadingLabel = "Loading",
  skeletonRows = 3,
}: DataTableProps<T>) => {
  const cellClass = (column: DataTableColumn<T>) => cx(column.key, column.wrap && "wrap");
  return (
    <div
      className={cx("DataTable", !rows && "loading", className)}
      role={rows ? "region" : "status"}
      aria-label={rows ? label : loadingLabel}
      aria-busy={!rows || undefined}
      tabIndex={rows ? 0 : undefined}
    >
      <table aria-hidden={!rows || undefined}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={cellClass(column)}>{column.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {!rows ? Array.from({ length: skeletonRows }, (_, index) => (
            <tr key={index}>
              {columns.map((column) => (
                <td key={column.key} className={cellClass(column)}><Skeleton shape={column.skeleton} /></td>
              ))}
            </tr>
          )) : rows.length === 0 ? (
            <tr>
              <td className="empty" colSpan={columns.length}>{empty}</td>
            </tr>
          ) : rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.key} className={cellClass(column)}>{column.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
