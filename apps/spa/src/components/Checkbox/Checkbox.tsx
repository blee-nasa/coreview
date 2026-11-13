import "./Checkbox.css";
import { cx } from "@services";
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
  const checkboxClasses = cx("checkbox", className);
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
