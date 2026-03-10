const { useState, useEffect } = React;

const DEFAULT_LABEL_CLASSES = [
  "form-control-label",
  "select",
]

const DEFAULT_LABEL_PROPS = {
  className: [],
}

const DEFAULT_SELECT_CLASSES = [
  "form-control",
  "select",
  "form-select",
]

const DEFAULT_OPTIONS = [
  { label: "Option 1", value: "1" },
  { label: "Option 2", value: "2" }
]

const Dropdown = ({
  label,
  options = DEFAULT_OPTIONS,
  callback = () => { },
  className = [],
  disabled = false,
  optional = true,
  labelProps = DEFAULT_LABEL_PROPS,
  isValid,
  style,
  ...props
}) => {

  const labelClassName = [
    ...DEFAULT_LABEL_CLASSES,
    ...labelProps.className.split ? labelProps.className.split(" ") : labelProps.className,
    disabled ? "disabled" : null,
    optional ? "optional" : "required",
  ].filter(cn => !!cn).join(" ");

  const selectClassName = [
    ...DEFAULT_SELECT_CLASSES,
    ...className.split ? className.split(" ") : className,
    disabled ? "disabled" : null,
    optional ? "optional" : "required",
    isValid === true ? "is-valid" : isValid === false ? "is-invalid" : null,
  ].filter(cn => !!cn).join(" ");

  return (
    <div style={{ flex: 1, ...style }}>
      {
        !label ? null : (
          <label
            className={labelClassName}
          >
            {label}
            {optional ? null : <abbr title="Required">*</abbr>}
          </label>
        )
      }
      <select className={selectClassName} onChange={callback} disabled={disabled} {...props}>
        <option />
        {
          options.map(({ label, value }) => (
            <option
              key={value}
              value={value}
            >
              {label}
            </option>
          ))
        }
      </select>
    </div>
  )
}
