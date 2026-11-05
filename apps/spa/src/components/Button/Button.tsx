import "./Button.css";
type ButtonVariant = "primary" | "secondary" | "destructive";
interface ButtonProps {
  className?: string;
  type?: "button" | "submit" | "reset";
  variant?: ButtonVariant;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  children: React.ReactNode;
}
export const Button = ({
  className,
  type = "button",
  variant = "primary",
  onClick,
  disabled,
  children,
}: ButtonProps) => (
  <button
    className={["Button", `${variant}`, className].filter(Boolean).join(" ")}
    type={type}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </button>
);
