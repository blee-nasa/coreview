import { cx } from "@services";
import "./Skeleton.css";

interface SkeletonProps {
  className?: string;
  width?: string;
  shape?: "line" | "pill";
}

export const Skeleton = ({ className, width, shape = "line" }: SkeletonProps) => (
  <span className={cx("Skeleton", shape, className)} style={width ? { width } : undefined} aria-hidden="true" />
);
