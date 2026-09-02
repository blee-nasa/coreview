import React from "react";

import { ReactComponent } from "../ReactComponent";

export interface TextAreaProps {
  label?: string;
  placeholder?: string;
  className?: string | string[];
  disabled?: boolean;
  required?: boolean;
  rows?: number;
  onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  value?: string;
  [key: string]: unknown;
}

const toClassList = (className: string | string[]) =>
  Array.isArray(className) ? className : className.split(" ");

export const TextArea = ({
  label = "",
  placeholder = "",
  className = "",
  disabled = false,
  required = false,
  rows = 3,
  onChange = () => {},
  value = "",
  ...props
}: TextAreaProps) => {
  const textAreaClassNames = [
    ...["form-control", "form-control-sm"],
    ...toClassList(className),
    disabled ? "disabled" : null,
    !required ? "optional" : "required",
  ]
    .filter((cn) => !!cn)
    .join(" ");

  return (
    <ReactComponent>
      <div className="d-flex col">
        <div className="flex-grow-1">
          {!label ? null : (
            <label className="form-control-label">
              {label} {!required ? null : <abbr title="Required">*</abbr>}
            </label>
          )}
          <textarea
            className={textAreaClassNames}
            style={{ resize: "none" }}
            rows={rows}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            disabled={disabled}
            {...props}
          />
        </div>
      </div>
    </ReactComponent>
  );
};
