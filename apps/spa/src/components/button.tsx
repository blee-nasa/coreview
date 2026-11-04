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
}: ButtonProps) => {
  const classNames = [classes.button, classes[variant], className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      className={classNames}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

const classes = {
  button: [
    "px-3",
    "py-1.5",
    "rounded-md",
    "border",
    "enabled:cursor-pointer",
    "disabled:opacity-50",
    "disabled:cursor-not-allowed",
  ].join(" "),
  primary: ["bg-nasa-blue", "border-nasa-blue", "text-white"].join(" "),
  secondary: ["bg-white", "border-nasa-blue", "text-nasa-blue"].join(" "),
  destructive: ["bg-nasa-red", "border-nasa-red", "text-white"].join(" "),
};
