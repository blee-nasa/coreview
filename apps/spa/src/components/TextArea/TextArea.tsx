import "./TextArea.css";
import { useId } from "react";
import { cx } from "@services";

interface TextAreaProps {
  className?: string;
  label?: string;
  name?: string;
  value?: string;
  rows?: number;
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
  /** true shows the valid state, false the invalid state, undefined neither. */
  isValid?: boolean;
}

export const TextArea = ({
  className,
  label,
  name,
  value,
  rows = 4,
  disabled,
  loading = false,
  required,
  onChange,
  onBlur,
  onFocus,
  isValid,
}: TextAreaProps) => {
  const id = useId();
  const validity = isValid === true ? "valid" : isValid === false ? "invalid" : "neutral";
  const inputClasses = cx("input", validity, loading && "loading");
  return (
    <div className={cx("TextArea", className)}>
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        className={inputClasses}
        name={name}
        value={value}
        rows={rows}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        required={required}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        aria-invalid={isValid === false || undefined}
      />
    </div>
  );
};
