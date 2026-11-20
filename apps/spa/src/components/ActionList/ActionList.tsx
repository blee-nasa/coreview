import type { ReactNode } from "react";
import { cx } from "@services";
import "./ActionList.css";

interface ActionListProps {
  className?: string;
  children: ReactNode;
}

export const ActionList = ({ className, children }: ActionListProps) => (
  <ul className={cx("ActionList", className)}>{children}</ul>
);
