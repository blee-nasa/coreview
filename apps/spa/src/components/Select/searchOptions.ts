import Fuse, { type FuseResultMatch, type RangeTuple } from "fuse.js";
import type { SelectOption } from "./Select";

export interface HighlightedText {
  text: string;
  ranges: readonly RangeTuple[];
}

export interface SearchResult {
  option: SelectOption;
  label: HighlightedText;
  detail?: HighlightedText;
}

const matchedLength = ({ indices }: FuseResultMatch) =>
  indices.reduce((total, [start, end]) => total + end - start + 1, 0);

const isSearchable = ({ pinned, exactMatchOnly }: SelectOption) => !pinned && !exactMatchOnly;

const exactMatch = (option: SelectOption, query: string): SearchResult | null => {
  const matches = (text: string) => text.toLowerCase() === query.toLowerCase();
  const whole = (text: string): HighlightedText => ({ text, ranges: [[0, text.length - 1]] });
  if (matches(option.label)) return { option, label: whole(option.label) };
  const term = option.searchTerms?.find(matches);
  return term ? { option, label: { text: option.label, ranges: [] }, detail: whole(term) } : null;
};

export const createOptionIndex = (options: SelectOption[]) =>
  new Fuse(options.filter(isSearchable), {
    keys: [{ name: "label", weight: 2 }, "searchTerms"],
    includeMatches: true,
    ignoreLocation: true,
    threshold: 0.35,
    minMatchCharLength: 2,
  });

export const searchOptions = (options: SelectOption[], index: Fuse<SelectOption>, query: string): SearchResult[] => {
  const pinned = options.filter((option) => option.pinned).map((option) => ({ option, label: { text: option.label, ranges: [] } }));
  if (!query.trim()) return [...options.filter(isSearchable).map((option) => ({ option, label: { text: option.label, ranges: [] } })), ...pinned];

  const results = index.search(query.trim()).map(({ item, matches = [] }): SearchResult => {
    const labelMatch = matches.find(({ key }) => key === "label");
    const termMatch = labelMatch ? undefined : matches
      .filter(({ key }) => key === "searchTerms")
      .reduce<FuseResultMatch | undefined>((best, match) => !best || matchedLength(match) > matchedLength(best) ? match : best, undefined);
    return {
      option: item,
      label: { text: item.label, ranges: labelMatch?.indices ?? [] },
      detail: termMatch?.value ? { text: termMatch.value, ranges: termMatch.indices } : undefined,
    };
  });
  const exactOnly = options
    .filter(({ exactMatchOnly }) => exactMatchOnly)
    .map((option) => exactMatch(option, query.trim()))
    .filter((result): result is SearchResult => !!result);
  return [...results, ...exactOnly, ...pinned];
};
