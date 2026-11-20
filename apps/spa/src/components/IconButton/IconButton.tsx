import type { KeyboardEventHandler, PointerEventHandler, Ref } from "react";
import type { LucideIcon } from "lucide-react";
import { cx } from "@services";
import "./IconButton.css";

interface IconButtonProps {
  ref?: Ref<HTMLButtonElement>;
  className?: string;
  icon: LucideIcon;
  label: string;
  variant?: "neutral" | "destructive";
  disabled?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onKeyDown?: KeyboardEventHandler<HTMLButtonElement>;
  onPointerDown?: PointerEventHandler<HTMLButtonElement>;
}

export const IconButton = ({ ref, className, icon: Icon, label, variant = "neutral", disabled, onClick, onKeyDown, onPointerDown }: IconButtonProps) => (
  <button
    ref={ref}
    type="button"
    className={cx("IconButton", variant, className)}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    onKeyDown={onKeyDown}
    onPointerDown={onPointerDown}
  >
    <Icon size={16} aria-hidden="true" />
    <span className="tooltip" aria-hidden="true">{label}</span>
  </button>
);
