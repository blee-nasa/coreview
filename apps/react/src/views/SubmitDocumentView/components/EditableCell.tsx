import React, { useState } from "react";

import { Skeleton, TextInput } from "@components";

const CELL_HEIGHT = "3rem";

export interface EditableCellProps {
  value?: string;
  placeholder?: string;
  onSave?: (value: string) => void;
  loading?: boolean;
}

export const EditableCell = ({
  value = "",
  placeholder = "",
  onSave = () => {},
  loading = false,
}: EditableCellProps) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const handleClick = () => {
    if (loading) return;
    setDraft(value);
    setEditing(true);
  };

  const handleBlur = () => {
    setEditing(false);
    onSave(draft);
  };

  return (
    <td
      style={{ width: "25%" }}
      className="p-0 align-middle"
      onClick={handleClick}
    >
      {editing ? (
        <TextInput
          value={draft}
          onChange={({ target: { value } }) => setDraft(value)}
          onBlur={handleBlur}
          autoFocus
          style={{
            height: CELL_HEIGHT,
            boxSizing: "border-box",
            fontSize: "inherit",
          }}
        />
      ) : (
        <div
          className="d-flex align-items-center px-2"
          style={{
            height: CELL_HEIGHT,
            boxSizing: "border-box",
            transform: "translate(1px, 1px)",
          }}
        >
          {loading ? (
            <div className="w-100">
              <Skeleton />
            </div>
          ) : value ? (
            value
          ) : (
            <span className="text-muted fst-italic">{placeholder}</span>
          )}
        </div>
      )}
    </td>
  );
};
