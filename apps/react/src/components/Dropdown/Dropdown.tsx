import React from "react";

import { ICONS } from "@api";

import { Button } from "../Button";
import { ReactComponent } from "../ReactComponent";
export interface DropdownOption {
  label: string;
  value: string;
  group?: string;
  disabled?: boolean;
}

export interface DropdownProps {
  label?: string;
  labelProps?: { className: string | string[] };
  placeholder?: string;
  options?: DropdownOption[];
  className?: string | string[];
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  isValid?: boolean;
  onChange?: (event: { target: { name?: string; value: string } }) => void;
  value?: string;
  showClearButton?: boolean;
  [key: string]: unknown;
}

const DEFAULT_OPTIONS: DropdownOption[] = [
  { label: "Option 1", value: "1", group: "Group 1" },
  { label: "Option 2", value: "2", group: "Group 2", disabled: true },
  { label: "Option 3", value: "3", group: "Group 2" },
];

const toClassList = (className: string | string[]) =>
  Array.isArray(className) ? className : className.split(" ");

export const Dropdown = ({
  label = "",
  labelProps = {
    className: [],
  },
  placeholder = "Select ...",
  options = DEFAULT_OPTIONS,
  className = "",
  disabled = false,
  loading = false,
  required = false,
  isValid = undefined,
  onChange = () => {},
  value = "",
  showClearButton = false,
  ...props
}: DropdownProps) => {
  const hasValue = value !== "";

  const groups = [
    ...new Set(
      options.filter((option) => !!option.group).map((option) => option.group),
    ),
  ];

  const renderOptions = (list: DropdownOption[]) =>
    list.map((option) => (
      <option
        key={option.value}
        value={option.value}
        disabled={option.disabled}
      >
        {option.label}
      </option>
    ));

  const labelClassNames = [
    ...["form-control-label", "select"],
    ...toClassList(labelProps.className),
    disabled ? "disabled" : null,
    !required ? "optional" : "required",
  ]
    .filter((cn) => !!cn)
    .join(" ");

  const selectClassNames = [
    ...["form-control", "select", "form-select", "form-select-sm"],
    ...toClassList(className),
    disabled ? "disabled" : null,
    !required ? "optional" : "required",
    isValid === true ? "is-valid" : isValid === false ? "is-invalid" : null,
  ]
    .filter((cn) => !!cn)
    .join(" ");

  const handleClearValue = () =>
    onChange({
      target: {
        name: props.name,
        value: "",
      },
    });

  return (
    <ReactComponent>
      <div className="d-flex col">
        <div className="flex-grow-1">
          {!label ? null : (
            <label className={labelClassNames}>
              {label} {!required ? null : <abbr title="Required">*</abbr>}
            </label>
          )}
          <div className="d-flex col">
            {loading ? (
              <div
                className={`${selectClassNames} placeholder-glow`}
                aria-hidden="true"
              >
                <span
                  className="placeholder col-12 rounded-1"
                  style={{ opacity: 0.35 }}
                />
              </div>
            ) : (
              <select
                className={selectClassNames}
                value={value}
                onChange={onChange}
                disabled={disabled}
                {...props}
              >
                <option disabled hidden value="">
                  {placeholder}
                </option>
                {groups.length
                  ? groups.map((group) => (
                      <optgroup key={group} label={group}>
                        {renderOptions(
                          options.filter((option) => option.group === group),
                        )}
                      </optgroup>
                    ))
                  : renderOptions(options)}
              </select>
            )}
            {!showClearButton ? null : (
              <div className="d-flex align-items-center justify-content-center">
                <Button
                  className={`btn-s btn-outline-${hasValue ? "danger" : "secondary"} p-2 border-0`}
                  style={{ marginBottom: 1 }}
                  icon={ICONS.REMOVE}
                  title=""
                  onClick={handleClearValue}
                  disabled={!hasValue}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </ReactComponent>
  );
};
