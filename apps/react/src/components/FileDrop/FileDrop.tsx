import React, { useRef, useState } from "react";

import { ReactComponent } from "../ReactComponent";

export interface FileDropProps {
  label?: string;
  required?: boolean;
  file?: File | null;
  onChange?: (file: File | null) => void;
  prompt?: string;
}

export const FileDrop = ({
  label = "",
  required = false,
  file = null,
  onChange = () => {},
  prompt = "Drag & drop a file here, or click to browse ...",
}: FileDropProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    onChange(event.dataTransfer.files?.[0] ?? null);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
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
          role="button"
          className={`border border-2 rounded p-3 text-center ${
            dragging ? "border-primary bg-light" : "border-secondary-subtle"
          }`}
          style={{ borderStyle: "dashed" }}
          onClick={() => inputRef.current?.click()}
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
