import React from 'react';
import { IconsService } from '@api';
import { Button } from './Button';

export const Dropdown = ({
  label,
  labelProps = {
    className: [],
  },
  placeholder = "Select ...",
  options = [
    { label: "Option 1", value: "1", group: "Group 1" },
    { label: "Option 2", value: "2", group: "Group 2", disabled: true },
    { label: "Option 3", value: "3", group: "Group 2" },
  ],
  className = [],
  disabled,
  required,
  isValid,
  onChange = () => { },
  value = "",
  showClearButton = true,
  ...props
}) => {
  const hasValue = value !== "";

  const groups = [...new Set(options.filter(option => !!option.group).map(option => option.group))];

  const Options = ({ list }) => list.map(({ label, value, disabled }) => (
    <option key={value} value={value} disabled={disabled}>{label}</option>
  ))

  const OptionGroup = ({ label }) => (
    <optgroup label={label}>
      <Options list={options.filter(({ group }) => group === label)} />
    </optgroup>
  )

  const labelClassNames = [
    ...[
      "form-control-label",
      "select",
    ],
    ...labelProps.className.split ? labelProps.className.split(" ") : labelProps.className,
    disabled ? "disabled" : null,
    !required ? "optional" : "required",
  ].filter(cn => !!cn).join(" ");

  const selectClassNames = [
    ...[
      "form-control",
      "select",
      "form-select",
      "form-select-sm",
    ],
    ...className.split ? className.split(" ") : className,
    disabled ? "disabled" : null,
    !required ? "optional" : "required",
    isValid === true ? "is-valid" : isValid === false ? "is-invalid" : null,
  ].filter(cn => !!cn).join(" ");

  const handleClearValue = () => onChange({
    target: {
      name: props.name,
      value: "",
    }
  });

  const ClearButton = () => !showClearButton ? null : (
    <div className="d-flex align-items-center justify-content-center">
      <Button
        className={`btn-s btn-outline-${hasValue ? "danger" : "secondary"} p-2 border-0`}
        style={{ marginBottom: 1 }}
        icon={IconsService.ICONS.REMOVE}
        title=""
        onClick={handleClearValue}
        disabled={!hasValue}
      />
    </div>
  )

  return (
    <div className="d-flex col">
      <div className="flex-grow-1">
        {
          !label ? null : (
            <label
              className={labelClassNames}
            >
              {label}{" "}
              {!required ? null : <abbr title="Required">*</abbr>}
            </label>
          )
        }
        <div className="d-flex col">
          <select
            className={selectClassNames}
            value={value}
            onChange={onChange}
            disabled={disabled}
            {...props}
          >
            <option disabled hidden value="">{placeholder}</option>
            {
              !!groups.length ? groups.map(group => (
                <OptionGroup key={group} label={group} />
              )) : <Options list={options} />
            }
          </select>
          <ClearButton />
        </div>
      </div>
    </div>
  )
}

