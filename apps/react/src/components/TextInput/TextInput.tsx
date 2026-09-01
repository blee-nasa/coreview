import React from "react";

import { ReactComponent } from "../ReactComponent";

export interface TextInputProps {
  label?: string;
  labelProps?: { className: string | string[] };
  placeholder?: string;
  className?: string | string[];
  disabled?: boolean;
  required?: boolean;
  isValid?: boolean;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  value?: string;
  [key: string]: unknown;
}

const toClassList = (className: string | string[]) =>
  Array.isArray(className) ? className : className.split(" ");

export const TextInput = ({
  label = "",
  labelProps = {
    className: [],
  },
  placeholder = "",
  className = "",
  disabled = false,
  required = false,
  isValid = undefined,
  onChange = () => {},
  value = "",
  ...props
}: TextInputProps) => {
  const labelClassNames = [
    ...["form-control-label", "string"],
    ...toClassList(labelProps.className),
    disabled ? "disabled" : null,
    !required ? "optional" : "required",
  ]
    .filter((cn) => !!cn)
    .join(" ");

  const inputClassNames = [
    ...["form-control", "string", "form-control-sm"],
    ...toClassList(className),
    disabled ? "disabled" : null,
    !required ? "optional" : "required",
    isValid === true ? "is-valid" : isValid === false ? "is-invalid" : null,
  ]
    .filter((cn) => !!cn)
    .join(" ");

  return (
    <ReactComponent>
      <div className="d-flex col">
        <div className="flex-grow-1">
          {!label ? null : (
            <label className={labelClassNames}>
              {label} {!required ? null : <abbr title="Required">*</abbr>}
            </label>
          )}
          <input
            type="text"
            className={inputClassNames}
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
