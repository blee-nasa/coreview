import React from 'react';
import { Button } from '../Button/Button';
import { IconsService } from '@services';
import { FuzzySearch } from '../FuzzySearch/FuzzySearch';

interface Author {
  name: string;
  affiliation: string;
  phone: string;
  email: string;
}

interface AuthorSelectorProps {
  searchItems?: Author[];
  onSelect?: (item: Author | undefined) => void;
  onCommitField?: (field: keyof Author, value: string) => void;
  onRemove?: () => void;
  value?: Author | undefined;
}

const defaultSearchItems: Author[] = [];

export const AuthorSelector = ({ searchItems = defaultSearchItems, onSelect, onCommitField, onRemove, value }: AuthorSelectorProps) => {
  const renderResult = (researcher: typeof searchItems[0]) => (
    <div>
      <strong>{researcher.name}</strong><br />
      <small>{researcher.affiliation}</small>
    </div>
  );

  const handleSelect = (item: typeof searchItems[0] | undefined) => {
    onSelect?.(item);
  };

  const handleRemove = () => {
    onRemove?.();
  }

  return (
    <div className="d-flex flex-row gap-1">
      <FuzzySearch placeholder="Author Name" items={searchItems} searchKeys={['name']} renderResult={renderResult} onSelect={handleSelect} onCommit={(v) => onCommitField?.('name', v)} value={value?.name} />
      <FuzzySearch placeholder="Affiliation" items={searchItems} searchKeys={['affiliation']} renderResult={renderResult} onSelect={handleSelect} onCommit={(v) => onCommitField?.('affiliation', v)} value={value?.affiliation} />
      <FuzzySearch placeholder="Phone or Extension" items={searchItems} searchKeys={['phone']} renderResult={renderResult} onSelect={handleSelect} onCommit={(v) => onCommitField?.('phone', v)} value={value?.phone} />
      <FuzzySearch placeholder="Email" items={searchItems} searchKeys={['email']} renderResult={renderResult} onSelect={handleSelect} onCommit={(v) => onCommitField?.('email', v)} value={value?.email} />
      <Button icon={IconsService.ICONS.REMOVE} className="btn-danger" onClick={handleRemove} />
    </div>
  )
};
