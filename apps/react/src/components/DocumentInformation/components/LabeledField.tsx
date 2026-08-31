import React from "react";

interface LabeledFieldProps {
  label: string;
  value: string;
  hasValue?: boolean;
  className?: string;
}

export const LabeledField = ({
  label,
  value,
  hasValue = true,
  className,
}: LabeledFieldProps) => (
  <div className={className}>
    <small className="text-muted text-uppercase fw-semibold me-1">
      {label}
    </small>
    <span className={!hasValue ? "fst-italic opacity-75" : undefined}>
      {value}
    </span>
  </div>
);
