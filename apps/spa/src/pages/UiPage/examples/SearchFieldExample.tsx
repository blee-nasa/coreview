import { useState } from "react";
import { SearchField } from "@components/SearchField";
import UI_CONFIG from "../UiPage.json";

const COPY = UI_CONFIG.SEARCH_FIELD;

export const SearchFieldExample = () => {
  const [value, setValue] = useState("");

  return (
    <div className="item">
      <h3>{COPY.TITLE}</h3>
      <div className="column">
        <SearchField label={COPY.LABEL} placeholder={COPY.PLACEHOLDER} clearLabel={COPY.CLEAR} value={value} onChange={setValue} />
        <SearchField label={COPY.DISABLED} placeholder={COPY.DISABLED} clearLabel={COPY.CLEAR} value="" onChange={() => { }} disabled />
        <SearchField label={COPY.LOADING} placeholder={COPY.LOADING} clearLabel={COPY.CLEAR} value="" onChange={() => { }} loading />
      </div>
    </div>
  );
};