import "./TextField.css";
// Styling reference: see the "Rails sign-in fields" comment on issue #52.
import { useId } from "react";
interface TextFieldProps {
  className?: string;
  label: string;
  labelEnd?: React.ReactNode;
  type?: "text" | "email" | "password";
  name?: string;
  value?: string;
  disabled?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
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
  disabled,
  onChange,
  onBlur,
  onFocus,
  isValid,
}: TextFieldProps) => {
  const id = useId();
  const fieldClasses = ["TextField", className].filter(Boolean).join(" ");
  const validity =
    isValid === true ? "valid" : isValid === false ? "invalid" : "neutral";
  const inputClasses = ["input", validity].join(" ");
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
        disabled={disabled}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        aria-invalid={isValid === false || undefined}
      />
    </div>
  );
};
