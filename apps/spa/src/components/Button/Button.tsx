import "./Button.css";
import { cx } from "@services";
type ButtonVariant = "primary" | "secondary" | "destructive";
interface ButtonProps {
  "aria-pressed"?: boolean;
  className?: string;
  type?: "button" | "submit" | "reset";
  variant?: ButtonVariant;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  children: React.ReactNode;
}
export const Button = ({
  "aria-pressed": pressed,
  className,
  type = "button",
  variant = "primary",
  onClick,
  disabled,
  children,
}: ButtonProps) => (
  <button
    aria-pressed={pressed}
    className={cx("Button", variant, className)}
    type={type}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </button>
);
