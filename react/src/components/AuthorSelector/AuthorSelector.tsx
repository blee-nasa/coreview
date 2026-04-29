import React from 'react';
import { TextInput } from '../TextInput/TextInput';
import { Button } from '../Button/Button';
import { IconsService } from '@services';
import { FuzzySearch } from '../FuzzySearch/FuzzySearch';

export const AuthorSelector = () => (
  <div className="d-flex flex-row gap-1">
    <FuzzySearch placeholder="Author Name" />
    <FuzzySearch placeholder="Affiliation" />
    <FuzzySearch placeholder="Phone or Extension" />
    <FuzzySearch placeholder="Email" />
    <Button icon={IconsService.ICONS.REMOVE} className="btn-danger" />
  </div>
);
