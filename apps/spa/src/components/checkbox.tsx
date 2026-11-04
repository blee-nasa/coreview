interface CheckboxProps {
  className?: string;
  checked?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  children: React.ReactNode;
}

export const Checkbox = ({ className, checked, onChange, disabled, children }: CheckboxProps) => {
  const checkboxClasses = [classes.checkbox, className].filter(Boolean).join(" ");

  return (
    <label className={classes.label}>
      <input
        type="checkbox"
        className={checkboxClasses}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
      />
      {children}
    </label>
  );
};

const classes = {
  label: [
    "flex",
    "items-center",
    "gap-2",
    "has-enabled:cursor-pointer",
    "has-disabled:text-gray",
    "has-disabled:cursor-not-allowed",
  ].join(" "),
  checkbox: ["-translate-y-px"].join(" "),
};
