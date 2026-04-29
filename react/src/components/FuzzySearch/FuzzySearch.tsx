import React, { useState } from 'react';
import Fuse from 'fuse.js';
import { TextInput } from '../TextInput/TextInput';

interface FuzzySearchProps<T> {
  items?: T[];
  searchKeys?: (keyof T)[];
  renderResult?: (item: T) => React.ReactNode;
  onSelect?: (item: T) => void;
  onCommit?: (value: string) => void;
  placeholder?: string;
  className?: string;
  value?: string;
}

export const FuzzySearch = <T extends object>({
  items = [],
  searchKeys = [],
  renderResult,
  onSelect,
  onCommit,
  placeholder = 'Search...',
  className = '',
  value,
}: FuzzySearchProps<T>) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<T[]>([]);

  const fuse = new Fuse(items, {
    keys: searchKeys as string[],
    threshold: 0.4,
    ignoreLocation: true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    if (value.trim() === '') {
      setResults([]);
    } else {
      setResults(fuse.search(value).map((r) => r.item));
    }
    onCommit?.(value);
  };

  const handleSelect = (item: T) => {
    onSelect?.(item);
    setResults([]);
    setQuery("");
  };

  return (
    <div className="position-relative flex-grow-1">
      <TextInput
        value={query || value || ''}
        onChange={handleChange}
        placeholder={placeholder}
        className={`fuzzy-search ${className}`}
      />
      {results.length > 0 && (
        <ul
          role="listbox"
          className="list-group"
          style={{ position: 'absolute', zIndex: 1000, width: '100%' }}
        >
          {results.map((item, index) => (
            <li
              key={index}
              role="option"
              aria-selected={false}
              className="list-group-item list-group-item-action"
              style={{ cursor: 'pointer' }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelect(item)}
            >
              {renderResult ? renderResult(item) : String(item)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
