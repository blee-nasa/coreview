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
  value?: Author | undefined;
}

const defaultSearchItems: Author[] = [];

export const AuthorSelector = ({ searchItems = defaultSearchItems, onSelect, value }: AuthorSelectorProps) => {
  const renderResult = (researcher: typeof searchItems[0]) => (
    <div>
      <strong>{researcher.name}</strong><br />
      <small>{researcher.affiliation}</small>
    </div>
  );

  const handleSelect = (item: typeof searchItems[0] | undefined) => {
    onSelect?.(item);
  };

  return (
    <div className="d-flex flex-row gap-1">
      <FuzzySearch placeholder="Author Name" items={searchItems} searchKeys={['name']} renderResult={renderResult} onSelect={handleSelect} value={value?.name} />
      <FuzzySearch placeholder="Affiliation" items={searchItems} searchKeys={['affiliation']} renderResult={renderResult} onSelect={handleSelect} value={value?.affiliation} />
      <FuzzySearch placeholder="Phone or Extension" items={searchItems} searchKeys={['phone']} renderResult={renderResult} onSelect={handleSelect} value={value?.phone} />
      <FuzzySearch placeholder="Email" items={searchItems} searchKeys={['email']} renderResult={renderResult} onSelect={handleSelect} value={value?.email} />
      <Button icon={IconsService.ICONS.REMOVE} className="btn-danger" onClick={() => onSelect?.(undefined)} />
    </div>
  )
};
