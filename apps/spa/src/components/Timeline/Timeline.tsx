import type { Key, ReactNode } from "react";
import { Skeleton } from "@components/Skeleton";
import { cx } from "@services";
import "./Timeline.css";

export interface TimelineItem {
  key: Key;
  label: ReactNode;
  date: ReactNode;
  /** ISO date or date-time for the `time` element. */
  dateTime?: string;
  /** Marks the most recent step. */
  current?: boolean;
  /** A future or expected step, such as a due date. */
  pending?: boolean;
}

interface TimelineProps {
  className?: string;
  /** `null` while loading. */
  items: TimelineItem[] | null;
  loadingLabel?: string;
  skeletonItems?: number;
}

export const Timeline = ({ className, items, loadingLabel = "Loading", skeletonItems = 3 }: TimelineProps) => {
  if (!items) {
    return (
      <ol className={cx("Timeline", "loading", className)} role="status" aria-label={loadingLabel} aria-busy="true">
        {Array.from({ length: skeletonItems }, (_, index) => (
          <li key={index} aria-hidden="true">
            <span className="marker" />
            <Skeleton width="55%" />
            <Skeleton width="35%" />
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ol className={cx("Timeline", className)}>
      {items.map(({ key, label, date, dateTime, current, pending }) => (
        <li key={key} className={cx(current && "current", pending && "pending")} aria-current={current ? "step" : undefined}>
          <span className="marker" aria-hidden="true" />
          <span className="label">{label}</span>
          <time dateTime={dateTime}>{date}</time>
        </li>
      ))}
    </ol>
  );
};
