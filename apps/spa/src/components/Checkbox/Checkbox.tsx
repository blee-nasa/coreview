import "./Checkbox.css";
interface CheckboxProps {
  className?: string;
  checked?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  children: React.ReactNode;
}
export const Checkbox = ({
  className,
  checked,
  onChange,
  disabled,
  children,
}: CheckboxProps) => {
  const checkboxClasses = ["checkbox", className].filter(Boolean).join(" ");
  return (
    <label className={"Checkbox"}>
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
