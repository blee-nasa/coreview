import React, { ChangeEventHandler } from 'react';
import { IconsService } from '@services';
import { Button } from '@/components/Button/Button';

interface DropdownProps {
  label?: string;
  labelProps?: DropdownLabelProps;
  placeholder?: string;
  options?: {
    label: string;
    value: string;
    group?: string;
    disabled?: boolean;
  }[];
  className?: string;
  disabled?: boolean;
  required?: boolean;
  isValid?: boolean;
  onChange?: ChangeEventHandler<HTMLSelectElement>;
  onClear?: undefined | (() => void);
  value?: string;
  showClearButton?: boolean;
  name?: string;
}

interface DropdownLabelProps {
  className?: string;
  disabled?: boolean;
  required?: boolean;
}

export interface DropdownOption {
  label: string;
  value: string;
  group?: string;
  disabled?: boolean;
}

const DEFAULT_PROPS = {
  label: "",
  labelProps: { className: "" },
  placeholder: "Select ...",
  options: [
    { label: "Option 1", value: "1", group: "Group 1" },
    { label: "Option 2", value: "2", group: "Group 2", disabled: true },
    { label: "Option 3", value: "3", group: "Group 2" },
  ],
  className: "",
  disabled: false,
  required: false,
  isValid: undefined as boolean | undefined,
  onChange: () => { },
  onClear: undefined as undefined | (() => void),
  value: "",
}

export const Dropdown = ({
  label = DEFAULT_PROPS.label,
  labelProps = DEFAULT_PROPS.labelProps,
  placeholder = DEFAULT_PROPS.placeholder,
  options = DEFAULT_PROPS.options,
  className = DEFAULT_PROPS.className,
  disabled = DEFAULT_PROPS.disabled,
  required = DEFAULT_PROPS.required,
  isValid = DEFAULT_PROPS.isValid,
  onChange = DEFAULT_PROPS.onChange,
  onClear = DEFAULT_PROPS.onClear,
  value = DEFAULT_PROPS.value,
  ...props
}: DropdownProps) => {
  const hasValue = value !== "";

  const groups = [
    ...new Set(
      options.filter(option => !!option.group)
        .map(option => option.group)
    ),
  ]
    .filter(group => !!group) as string[];

  const Options = ({ list }: { list: DropdownOption[] }) => list.map(({ label, value, disabled }) => (
    <option key={value} value={value} disabled={disabled}>{label}</option>
  ))

  const OptionGroup = ({ label }: { label: string }) => (
    <optgroup label={label}>
      <Options list={options.filter(({ group }) => group === label)} />
    </optgroup>
  )

  const labelPropsClassName = labelProps.className || "";

  const labelClassNames = [
    ...[
      "form-control-label",
      "select",
    ],
    ...labelPropsClassName.split ? labelPropsClassName.split(" ") : labelPropsClassName,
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

  const handleClearValue = () => onClear && onClear();

  const ClearButton = () => !onClear ? null : (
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

