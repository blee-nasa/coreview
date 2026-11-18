import Fuse, { type FuseResultMatch, type RangeTuple } from "fuse.js";
import type { SelectOption } from "./Select";

export interface HighlightedText {
  text: string;
  /** Inclusive [start, end] character ranges to emphasize. */
  ranges: readonly RangeTuple[];
}

export interface SearchResult {
  option: SelectOption;
  label: HighlightedText;
  /** The search term that matched when the label itself didn't. */
  detail?: HighlightedText;
}

const matchedLength = ({ indices }: FuseResultMatch) =>
  indices.reduce((total, [start, end]) => total + end - start + 1, 0);

export const createOptionIndex = (options: SelectOption[]) =>
  new Fuse(options.filter(({ pinned }) => !pinned), {
    keys: [{ name: "label", weight: 2 }, "searchTerms"],
    includeMatches: true,
    ignoreLocation: true,
    threshold: 0.35,
    minMatchCharLength: 2,
  });

export const searchOptions = (options: SelectOption[], index: Fuse<SelectOption>, query: string): SearchResult[] => {
  const pinned = options.filter((option) => option.pinned).map((option) => ({ option, label: { text: option.label, ranges: [] } }));
  if (!query.trim()) return [...options.filter((option) => !option.pinned).map((option) => ({ option, label: { text: option.label, ranges: [] } })), ...pinned];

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
  return [...results, ...pinned];
};
