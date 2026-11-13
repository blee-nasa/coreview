import "./Toggle.css";

interface ToggleProps {
  className?: string;
  checked?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  offIcon?: React.ReactNode;
  onIcon?: React.ReactNode;
  "aria-label"?: string;
  children?: React.ReactNode;
}

export const Toggle = ({
  className,
  checked,
  onChange,
  disabled,
  offIcon,
  onIcon,
  "aria-label": ariaLabel,
  children,
}: ToggleProps) => (
  <label className={["Toggle", className].filter(Boolean).join(" ")}>
    {children && <span className="toggleLabel">{children}</span>}
    {offIcon && <span className="offIcon" aria-hidden="true">{offIcon}</span>}
    <input
      type="checkbox"
      role="switch"
      className="switch"
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      aria-label={ariaLabel}
    />
    {onIcon && <span className="onIcon" aria-hidden="true">{onIcon}</span>}
  </label>
);
