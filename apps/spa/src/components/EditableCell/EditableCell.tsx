import { useEffect, useRef, useState } from "react";
import { cx } from "@services";
import "./EditableCell.css";

interface EditableCellProps {
  className?: string;
  value: string;
  /** Accessible name for the cell's button and input. */
  label: string;
  /** Shown in place of an empty value. */
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  /** false shows the invalid state; true and undefined show neither. */
  isValid?: boolean;
  onSave: (value: string) => void;
}

export const EditableCell = ({ className, value, label, placeholder = "", disabled, loading, isValid, onSave }: EditableCellProps) => {
  const [draft, setDraft] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const refocusRef = useRef(false);
  const editing = draft !== null && !disabled;

  useEffect(() => {
    if (!editing && refocusRef.current) {
      refocusRef.current = false;
      buttonRef.current?.focus();
    }
  }, [editing]);

  const finish = (save: boolean, refocus: boolean) => {
    if (draft === null) return;
    refocusRef.current = refocus;
    if (save && draft !== value) onSave(draft);
    setDraft(null);
  };

  const classes = cx("EditableCell", isValid === false && "invalid", className);
  return (
    <td className={classes}>
      {loading ? (
        <span className="placeholder" aria-hidden="true" />
      ) : editing ? (
        <input
          className="input"
          aria-label={label}
          aria-invalid={isValid === false || undefined}
          value={draft}
          autoFocus
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => finish(true, false)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter") {
              event.preventDefault();
              finish(true, true);
            } else if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              finish(false, true);
            }
          }}
        />
      ) : (
        <button
          ref={buttonRef}
          type="button"
          className="display"
          aria-label={`${label}: ${value || placeholder}`}
          aria-invalid={isValid === false || undefined}
          disabled={disabled}
          onClick={() => setDraft(value)}
        >
          {value || <span className="unset">{placeholder}</span>}
        </button>
      )}
    </td>
  );
};
