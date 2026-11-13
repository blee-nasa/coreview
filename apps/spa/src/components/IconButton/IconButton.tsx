import type { LucideIcon } from "lucide-react";
import { cx } from "@services";
import "./IconButton.css";

interface IconButtonProps {
  className?: string;
  icon: LucideIcon;
  /** Accessible name, also shown as the tooltip. */
  label: string;
  variant?: "neutral" | "destructive";
  disabled?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export const IconButton = ({ className, icon: Icon, label, variant = "neutral", disabled, onClick }: IconButtonProps) => (
  <button
    type="button"
    className={cx("IconButton", variant, className)}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
  >
    <Icon size={16} aria-hidden="true" />
    <span className="tooltip" aria-hidden="true">{label}</span>
  </button>
);
