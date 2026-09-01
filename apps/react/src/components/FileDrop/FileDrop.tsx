import React, { useRef, useState } from "react";

import { ReactComponent } from "../ReactComponent";

export interface FileDropProps {
  id?: string;
  label?: string;
  required?: boolean;
  file?: File | null;
  disabled?: boolean;
  isValid?: boolean;
  onChange?: (file: File | null) => void;
  onClick?: () => void;
  prompt?: string;
}

export const FileDrop = ({
  id = undefined,
  label = "",
  required = false,
  file = null,
  disabled = false,
  isValid = undefined,
  onChange = () => {},
  onClick = () => {},
  prompt = "Drag & drop a file here, or click to browse ...",
}: FileDropProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    onChange(event.dataTransfer.files?.[0] ?? null);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled) return;
    setDragging(true);
  };

  return (
    <ReactComponent>
      <div>
        {!label ? null : (
          <label className="form-control-label">
            {label} {!required ? null : <abbr title="Required">*</abbr>}
          </label>
        )}
        <div
          id={id}
          role="button"
          tabIndex={0}
          className={`border border-2 rounded p-3 text-center ${
            dragging
              ? "border-primary bg-light"
              : isValid === false
                ? "border-danger"
                : "border-secondary-subtle"
          }`}
          style={{ borderStyle: "dashed" }}
          onClick={() => {
            if (disabled) return;
            onClick();
            inputRef.current?.click();
          }}
          onDragOver={handleDragOver}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {file ? (
            <span>{file.name}</span>
          ) : (
            <span className="text-muted fst-italic">{prompt}</span>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          className="d-none"
          onChange={({ target }) => onChange(target.files?.[0] ?? null)}
        />
      </div>
    </ReactComponent>
  );
};
