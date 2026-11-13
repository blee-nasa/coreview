import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cx } from "@services";
import "./SectionHeading.css";

interface SectionHeadingProps {
  className?: string;
  id?: string;
  level?: 2 | 3;
  icon: LucideIcon;
  /** Shown after the title when set. */
  count?: number | null;
  children: ReactNode;
}

export const SectionHeading = ({ className, id, level = 2, icon: Icon, count, children }: SectionHeadingProps) => {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <Heading id={id} className={cx("SectionHeading", className)}>
      <Icon className="icon" aria-hidden="true" />
      <span>{children}</span>
      {count != null && <span className="count">{count}</span>}
    </Heading>
  );
};
