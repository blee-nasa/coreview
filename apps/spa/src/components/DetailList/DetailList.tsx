import type { ReactNode } from "react";
import { Skeleton } from "@components/Skeleton";
import { cx } from "@services";
import "./DetailList.css";

export interface DetailItem {
  label: string;
  value?: ReactNode;
  /** Spans every column, for long text such as notes. */
  wide?: boolean;
}

interface DetailListProps {
  className?: string;
  items: DetailItem[];
  columns?: number;
  loading?: boolean;
  /** Shown for empty values; without it, empty items are hidden. */
  emptyValue?: string;
}

const isEmpty = (value: ReactNode) => value === null || value === undefined || value === false || value === "";

export const DetailList = ({ className, items, columns = 3, loading = false, emptyValue }: DetailListProps) => (
  <dl
    className={cx("DetailList", className)}
    style={{ "--detail-columns": columns } as React.CSSProperties}
    aria-busy={loading || undefined}
  >
    {items
      .filter(({ value }) => loading || emptyValue !== undefined || !isEmpty(value))
      .map(({ label, value, wide }) => (
        <div key={label} className={wide ? "wide" : undefined}>
          <dt>{label}</dt>
          {loading ? (
            <dd><Skeleton width="70%" /></dd>
          ) : isEmpty(value) ? (
            <dd className="unset">{emptyValue}</dd>
          ) : (
            <dd>{value}</dd>
          )}
        </div>
      ))}
  </dl>
);
