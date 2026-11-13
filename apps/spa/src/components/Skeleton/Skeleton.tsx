import { cx } from "@services";
import "./Skeleton.css";

interface SkeletonProps {
  className?: string;
  /** Defaults to 75% of the container. */
  width?: string;
  /** `pill` matches a Badge's height and shape. */
  shape?: "line" | "pill";
}

/** A pulsing, non-interactive placeholder for content that is loading. */
export const Skeleton = ({ className, width, shape = "line" }: SkeletonProps) => (
  <span className={cx("Skeleton", shape, className)} style={width ? { width } : undefined} aria-hidden="true" />
);
