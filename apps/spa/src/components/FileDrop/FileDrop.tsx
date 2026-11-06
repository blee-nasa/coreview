import { useEffect, useId, useRef, useState } from "react";
import { FileUp, X } from "lucide-react";
import { IconButton } from "@components/IconButton";
import "./FileDrop.css";

interface FileDropProps {
  className?: string;
  label: string;
  /** Shown in the drop zone while no file is selected. */
  prompt: string;
  /** Accessible label and tooltip for the remove-file button. */
  clearLabel: string;
  file: File | null;
  accept?: string;
  disabled?: boolean;
  required?: boolean;
  /** false shows the invalid state; true and undefined show neither. */
  isValid?: boolean;
  onChange: (file: File | null) => void;
}

export const FileDrop = ({ className, label, prompt, clearLabel, file, accept, disabled, required, isValid, onChange }: FileDropProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!file && inputRef.current) inputRef.current.value = "";
  }, [file]);

  const zoneClasses = ["zone", dragging && "dragging", isValid === false && "invalid", file && "selected"].filter(Boolean).join(" ");
  return (
    <div className={["FileDrop", className].filter(Boolean).join(" ")}>
      <label className="label" htmlFor={id}>{label}</label>
      <div
        className={zoneClasses}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled && event.dataTransfer.files[0]) onChange(event.dataTransfer.files[0]);
        }}
      >
        <input
          ref={inputRef}
          id={id}
          className="input"
          type="file"
          accept={accept}
          disabled={disabled}
          required={required}
          aria-invalid={isValid === false || undefined}
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        />
        <label className="prompt" htmlFor={id}>
          <FileUp size={18} aria-hidden="true" />
          {file ? <span className="fileName">{file.name}</span> : <span>{prompt}</span>}
        </label>
        {file && <IconButton icon={X} label={clearLabel} disabled={disabled} onClick={() => onChange(null)} />}
      </div>
    </div>
  );
};
