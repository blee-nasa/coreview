import "./Select.css";
import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  Autocomplete,
  Button,
  Collection,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  ListBoxLoadMoreItem,
  Popover,
  Select as AriaSelect,
  SearchField,
  SelectValue,
} from "react-aria-components";
import { useDebouncedValue } from "@contexts";
import { cx } from "@services";
import { createOptionIndex, searchOptions, type HighlightedText, type SearchResult } from "./searchOptions";

export interface SelectOption {
  value: string;
  label: string;
  note?: string;
  searchTerms?: string[];
  pinned?: boolean;
  disabled?: boolean;
  exactMatchOnly?: boolean;
  queryLabel?: (query: string) => ReactNode;
}

interface SelectProps {
  className?: string;
  portalContainer?: Element;
  label?: string;
  name?: string;
  options: SelectOption[];
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  onChange?: (value: string, searchText: string) => void;
  isValid?: boolean;
  searchable?: boolean;
  searchLabel?: string;
  noResultsMessage?: string;
  pageSize?: number;
}

const PLACEHOLDER_KEY = "\u0000placeholder";
const SEARCH_DEBOUNCE_MS = 200;
const POPOVER_OFFSET = 4;
const DIALOG_EDGE_GAP = 16;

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
  pageSize,
}: SelectProps) => {
  const [query, setQuery] = useState("");
  const searchQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS).trim();
  const [page, setPage] = useState({ query: "", count: pageSize ?? 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [popoverMaxHeight, setPopoverMaxHeight] = useState<number>();
  const index = useMemo(() => searchable ? createOptionIndex(options) : null, [searchable, options]);
  const trimmedQuery = query.trim();
  const exactMatch = !!searchQuery && options.some(({ label, pinned }) => !pinned && label.toLowerCase() === searchQuery.toLowerCase());
  const results: SearchResult[] = index
    ? searchOptions(options, index, searchQuery)
    : options.map((option) => ({ option, label: { text: option.label, ranges: [] } }));
  const visibleCount = page.query === searchQuery ? page.count : pageSize ?? 0;
  const unpinned = results.filter(({ option }) => !option.pinned);
  const hasMore = !!pageSize && unpinned.length > visibleCount;
  const pageResults = hasMore ? [...unpinned.slice(0, visibleCount), ...results.filter(({ option }) => option.pinned)] : results;
  const items = [
    ...(placeholder !== undefined && !required && value && !searchQuery
      ? [{ id: PLACEHOLDER_KEY, result: { option: { value: "", label: placeholder }, label: { text: placeholder, ranges: [] } } }]
      : []),
    ...pageResults
      .filter(({ option }) => !(option.queryLabel && exactMatch))
      .map((result) => ({ id: result.option.value, result })),
  ];
  const validity = isValid === true ? "valid" : isValid === false ? "invalid" : "neutral";
  const showQueryLabel = searchQuery && !exactMatch;

  const list = (
    <ListBox
      className="options"
      renderEmptyState={() => <div className="noResults">{noResultsMessage}</div>}
    >
      <Collection items={items}>
        {({ id, result }) => (
          <ListBoxItem
            id={id}
            textValue={result.option.label}
            isDisabled={result.option.disabled}
            className={cx("option", id === PLACEHOLDER_KEY && "unset", result.option.pinned && "pinned")}
          >
            <span className="optionLabel">
              {showQueryLabel && result.option.queryLabel ? result.option.queryLabel(searchQuery) : <Highlighted {...result.label} />}
            </span>
            {(result.detail || result.option.note) && (
              <span className="detail">
                {result.option.note && <span className="note">{result.option.note}</span>}
                {result.detail && <span className="match"><Highlighted {...result.detail} /></span>}
              </span>
            )}
          </ListBoxItem>
        )}
      </Collection>
      {hasMore && <ListBoxLoadMoreItem
        className="loadMore"
        onLoadMore={() => setPage({ query: searchQuery, count: visibleCount + (pageSize ?? 0) })}
      />}
    </ListBox>
  );

  return (
    <AriaSelect
      className={cx("Select", className)}
      name={name}
      value={value || null}
      onChange={(key) => onChange?.(key === null || key === PLACEHOLDER_KEY ? "" : String(key), trimmedQuery)}
      onOpenChange={(isOpen) => {
        if (isOpen) {
          const dialog = portalContainer?.closest("dialog");
          const trigger = triggerRef.current;
          setPopoverMaxHeight(dialog && trigger
            ? dialog.getBoundingClientRect().bottom - trigger.getBoundingClientRect().bottom - POPOVER_OFFSET - DIALOG_EDGE_GAP
            : undefined);
          return;
        }
        setQuery("");
        setPage({ query: "", count: pageSize ?? 0 });
      }}
      placeholder={placeholder ?? ""}
      isDisabled={disabled || loading}
      isRequired={required}
      isInvalid={isValid === false}
      validationBehavior="aria"
      aria-busy={loading || undefined}
    >
      <Label className="fieldLabel">{label}</Label>
      <div className="control">
        <Button ref={triggerRef} className={cx("input", validity, loading && "loading", !value && "unselected")}>
          <SelectValue>{({ selectedText, isPlaceholder }) => isPlaceholder ? placeholder : selectedText}</SelectValue>
        </Button>
      </div>
      <Popover
        className="SelectPopover"
        offset={POPOVER_OFFSET}
        maxHeight={popoverMaxHeight}
        UNSTABLE_portalContainer={portalContainer}
      >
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
