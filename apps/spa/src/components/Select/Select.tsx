import "./Select.css";
import { useId } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  className?: string;
  label?: string;
  name?: string;
  options: SelectOption[];
  /** Shown as the empty first choice; selecting it yields "". */
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLSelectElement>) => void;
  /** true shows the valid state, false the invalid state, undefined neither. */
  isValid?: boolean;
}

export const Select = ({
  className,
  label,
  name,
  options,
  placeholder,
  value,
  disabled,
  loading = false,
  required,
  onChange,
  onFocus,
  isValid,
}: SelectProps) => {
  const id = useId();
  const validity = isValid === true ? "valid" : isValid === false ? "invalid" : "neutral";
  const inputClasses = ["input", validity, loading && "loading", !value && "unselected"].filter(Boolean).join(" ");
  return (
    <div className={["Select", className].filter(Boolean).join(" ")}>
      <label htmlFor={id}>{label}</label>
      <div className="control">
        <select
          id={id}
          className={inputClasses}
          name={name}
          value={value}
          disabled={disabled || loading}
          aria-busy={loading || undefined}
          required={required}
          onChange={onChange}
          onFocus={onFocus}
          aria-invalid={isValid === false || undefined}
        >
          {placeholder !== undefined && <option value="" hidden={required || undefined}>{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
};
