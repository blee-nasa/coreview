import "./Select.css";
import { useMemo, useState, type ReactNode } from "react";
import {
  Autocomplete,
  Button,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SearchField,
  SelectValue,
} from "react-aria-components";
import { cx } from "@services";
import { createOptionIndex, searchOptions, type HighlightedText, type SearchResult } from "./searchOptions";

export interface SelectOption {
  value: string;
  label: string;
  note?: string;
  /** Extra text a searchable select matches against, such as an email address. */
  searchTerms?: string[];
  /** Always listed last in a searchable select, regardless of the search. */
  pinned?: boolean;
  /** Replaces the label while the search text doesn't exactly match any option's label; hidden when it does. */
  queryLabel?: (query: string) => ReactNode;
}

interface SelectProps {
  className?: string;
  portalContainer?: Element;
  label?: string;
  name?: string;
  options: SelectOption[];
  /** Shown as the empty first choice; selecting it yields "". */
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  /** `query` is the search text at the time of selection. */
  onChange?: (value: string, query: string) => void;
  /** true shows the valid state, false the invalid state, undefined neither. */
  isValid?: boolean;
  /** Adds a fuzzy search field above the options. */
  searchable?: boolean;
  searchLabel?: string;
  noResultsMessage?: string;
}

const PLACEHOLDER_KEY = "\u0000placeholder";

const Highlighted = ({ text, ranges }: HighlightedText) => {
  if (!ranges.length) return text;
  const parts = [];
  let cursor = 0;
  for (const [start, end] of [...ranges].sort(([a], [b]) => a - b)) {
    if (end < cursor) continue;
    const from = Math.max(start, cursor);
    if (from > cursor) parts.push(text.slice(cursor, from));
    parts.push(<strong key={from}>{text.slice(from, end + 1)}</strong>);
    cursor = end + 1;
  }
  parts.push(text.slice(cursor));
  return parts;
};

export const Select = ({
  className,
  portalContainer,
  label,
  name,
  options,
  placeholder,
  value,
  disabled,
  loading = false,
  required,
  onChange,
  isValid,
  searchable = false,
  searchLabel = "Search",
  noResultsMessage = "No matches",
}: SelectProps) => {
  const [query, setQuery] = useState("");
  const index = useMemo(() => searchable ? createOptionIndex(options) : null, [searchable, options]);
  const trimmedQuery = query.trim();
  const exactMatch = !!trimmedQuery && options.some(({ label, pinned }) => !pinned && label.toLowerCase() === trimmedQuery.toLowerCase());
  const results: SearchResult[] = index
    ? searchOptions(options, index, query)
    : options.map((option) => ({ option, label: { text: option.label, ranges: [] } }));
  const items = [
    ...(placeholder !== undefined && !required && value && !trimmedQuery
      ? [{ id: PLACEHOLDER_KEY, result: { option: { value: "", label: placeholder }, label: { text: placeholder, ranges: [] } } }]
      : []),
    ...results
      .filter(({ option }) => !(option.queryLabel && exactMatch))
      .map((result) => ({ id: result.option.value, result })),
  ];
  const validity = isValid === true ? "valid" : isValid === false ? "invalid" : "neutral";
  const showQueryLabel = trimmedQuery && !exactMatch;

  const list = (
    <ListBox
      className="options"
      items={items}
      renderEmptyState={() => <div className="noResults">{noResultsMessage}</div>}
    >
      {({ id, result }) => (
        <ListBoxItem
          id={id}
          textValue={result.option.label}
          className={cx("option", id === PLACEHOLDER_KEY && "unset", result.option.pinned && "pinned")}
        >
          <span className="optionLabel">
            {showQueryLabel && result.option.queryLabel ? result.option.queryLabel(trimmedQuery) : <Highlighted {...result.label} />}
          </span>
          {(result.detail || result.option.note) && (
            <span className="detail">
              {result.option.note && <span className="note">{result.option.note}</span>}
              {result.detail && <span className="match"><Highlighted {...result.detail} /></span>}
            </span>
          )}
        </ListBoxItem>
      )}
    </ListBox>
  );

  return (
    <AriaSelect
      className={cx("Select", className)}
      name={name}
      value={value || null}
      onChange={(key) => onChange?.(key === null || key === PLACEHOLDER_KEY ? "" : String(key), trimmedQuery)}
      onOpenChange={(isOpen) => !isOpen && setQuery("")}
      placeholder={placeholder ?? ""}
      isDisabled={disabled || loading}
      isRequired={required}
      isInvalid={isValid === false}
      validationBehavior="aria"
      aria-busy={loading || undefined}
    >
      <Label className="fieldLabel">{label}</Label>
      <div className="control">
        <Button className={cx("input", validity, loading && "loading", !value && "unselected")}>
          <SelectValue>{({ selectedText, isPlaceholder }) => isPlaceholder ? placeholder : selectedText}</SelectValue>
        </Button>
      </div>
      <Popover className="SelectPopover" offset={4} UNSTABLE_portalContainer={portalContainer}>
        {searchable ? (
          <Autocomplete inputValue={query} onInputChange={setQuery}>
            <SearchField className="search" aria-label={searchLabel} autoFocus>
              <Input placeholder={searchLabel} />
            </SearchField>
            {list}
          </Autocomplete>
        ) : list}
      </Popover>
    </AriaSelect>
  );
};
