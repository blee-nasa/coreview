import "./TextField.css";
// Styling reference: see the "Rails sign-in fields" comment on issue #52.
import { useId } from "react";
interface TextFieldProps {
  className?: string;
  label?: string;
  labelEnd?: React.ReactNode;
  type?: "text" | "email" | "password" | "date";
  name?: string;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  autoComplete?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  /** true shows the valid state, false the invalid state, undefined neither. */
  isValid?: boolean;
}
export const TextField = ({
  className,
  label,
  labelEnd,
  type = "text",
  name,
  value,
  placeholder,
  disabled,
  loading = false,
  required,
  autoComplete,
  onChange,
  onBlur,
  onFocus,
  onKeyDown,
  isValid,
}: TextFieldProps) => {
  const id = useId();
  const fieldClasses = ["TextField", className].filter(Boolean).join(" ");
  const validity =
    isValid === true ? "valid" : isValid === false ? "invalid" : "neutral";
  const inputClasses = ["input", validity, loading && "loading"].filter(Boolean).join(" ");
  return (
    <div className={fieldClasses}>
      <div className={"labelRow"}>
        <label htmlFor={id}>{label}</label>
        {labelEnd}
      </div>
      <input
        id={id}
        className={inputClasses}
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        required={required}
        autoComplete={autoComplete}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        aria-invalid={isValid === false || undefined}
      />
    </div>
  );
};
