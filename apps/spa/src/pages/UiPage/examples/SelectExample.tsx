import { useState } from "react";
import { Select } from "@components/Select";

const OPTIONS = [
  { value: "TM", label: "Technical Memorandum" },
  { value: "TP", label: "Technical Publication" },
  { value: "Other", label: "Other" },
];

const PEOPLE = [
  { value: "1", label: "Ada Lovelace", searchTerms: ["ada@example.com", "Analytical Engines"] },
  { value: "2", label: "Grace Hopper", searchTerms: ["grace@example.com", "Compilers"] },
  { value: "3", label: "Katherine Johnson", note: "Guest", searchTerms: ["katherine@example.com", "Flight Research"] },
  { value: "4", label: "Margaret Hamilton", searchTerms: ["margaret@example.com", "Flight Software"] },
  { value: "other", label: "Someone else…", pinned: true },
];

export const SelectExample = () => {
  const [value, setValue] = useState("");
  const [person, setPerson] = useState("");

  return (
    <div className="item">
      <h3>&lt;Select /&gt;</h3>
      <div className="column">
        <Select label="Document type" placeholder="Select a document type…" options={OPTIONS} value={value} onChange={setValue} />
        <Select label="Invalid" placeholder="Select…" options={OPTIONS} isValid={false} />
        <Select label="Disabled" options={OPTIONS} value="TM" disabled onChange={() => { }} />
        <Select label="Loading" placeholder="" options={[]} value="" loading onChange={() => { }} />
        <Select
          label="Searchable (try “flight” or “grase”)"
          placeholder="Select a person…"
          options={PEOPLE}
          value={person}
          searchable
          searchLabel="Search by name, email, or team"
          onChange={setPerson}
        />
      </div>
    </div>
  );
};
