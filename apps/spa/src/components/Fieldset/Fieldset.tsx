import "./Fieldset.css";
import { cx } from "@services";

interface FieldsetProps {
  className?: string;
  legend: string;
  /** Number of equal-width grid columns for the fields. */
  columns?: number;
  disabled?: boolean;
  children: React.ReactNode;
}

export const Fieldset = ({ className, legend, columns = 2, disabled, children }: FieldsetProps) => (
  <fieldset
    className={cx("Fieldset", className)}
    style={{ "--columns": columns } as React.CSSProperties}
    disabled={disabled}
  >
    <legend>{legend}</legend>
    {children}
  </fieldset>
);
