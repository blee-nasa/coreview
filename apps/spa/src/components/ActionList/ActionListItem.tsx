import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Tooltip } from "@components/Tooltip";
import { cx } from "@services";

interface ActionListItemProps {
  icon: LucideIcon;
  variant?: "default" | "destructive";
  disabled?: boolean;
  tooltip?: string;
  onClick?: () => void;
  children: ReactNode;
}

export const ActionListItem = ({ icon: Icon, variant = "default", disabled, tooltip, onClick, children }: ActionListItemProps) => {
  const button = (
    <button type="button" className={cx("action", variant)} disabled={disabled} onClick={onClick}>
      <Icon aria-hidden="true" />
      {children}
    </button>
  );
  return <li className="ActionListItem">{tooltip ? <Tooltip message={tooltip}>{button}</Tooltip> : button}</li>;
};
