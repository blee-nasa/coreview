import { useState } from "react";
import { Select } from "@components/Select";

const OPTIONS = [
  { value: "TM", label: "Technical Memorandum" },
  { value: "TP", label: "Technical Publication" },
  { value: "Other", label: "Other" },
];

export const SelectExample = () => {
  const [value, setValue] = useState("");

  return (
    <div className="item">
      <h3>&lt;Select /&gt;</h3>
      <div className="column">
        <Select label="Document type" placeholder="Select a document type…" options={OPTIONS} value={value} onChange={(event) => setValue(event.target.value)} />
        <Select label="Invalid" placeholder="Select…" options={OPTIONS} isValid={false} />
        <Select label="Disabled" options={OPTIONS} value="TM" disabled onChange={() => { }} />
        <Select label="Loading" placeholder="" options={[]} value="" loading onChange={() => { }} />
      </div>
    </div>
  );
};
