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
  const fieldClasses = [classes.field, className].filter(Boolean).join(" ");
  const validity =
    isValid === true
      ? classes.valid
      : isValid === false
        ? classes.invalid
        : classes.neutral;
  const inputClasses = [classes.input, validity].join(" ");

  return (
    <div className={fieldClasses}>
      <div className={classes.labelRow}>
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

const classes = {
  field: ["flex", "flex-col", "w-full", "font-heading"].join(" "),
  labelRow: [
    "flex",
    "justify-between",
    "items-baseline",
    "mb-1",
    "text-[0.8rem]",
    "leading-[1.2rem]",
  ].join(" "),
  input: [
    "block",
    "w-full",
    "px-3",
    "py-1.5",
    "leading-6",
    "text-base",
    "bg-white",
    "border",
    "rounded-md",
    "transition-[border-color,box-shadow]",
    "duration-150",
    "focus:outline-none",
    "focus:ring-2",
    "disabled:bg-gray-lightest",
    "disabled:text-gray",
    "disabled:cursor-not-allowed",
  ].join(" "),
  neutral: [
    "border-gray-lighter",
    "focus:border-primary-alt",
    "focus:ring-primary-alt-light",
  ].join(" "),
  feedback: [
    "pr-10",
    "bg-no-repeat",
    "bg-[length:1rem_1rem]",
    "bg-[position:right_0.75rem_center]",
  ].join(" "),
  get valid() {
    return [
      this.feedback,
      "border-success",
      "focus:border-success",
      "focus:ring-green-lightest",
      "feedback-icon-valid",
    ].join(" ");
  },
  get invalid() {
    return [
      this.feedback,
      "border-error",
      "focus:border-error",
      "focus:ring-secondary-lightest",
      "feedback-icon-invalid",
    ].join(" ");
  },
};
