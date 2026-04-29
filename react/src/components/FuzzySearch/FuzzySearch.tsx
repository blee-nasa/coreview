import React from 'react';
import { TextInput } from '../TextInput/TextInput';

export const FuzzySearch = ({ placeholder = "Search...", className = "", ...props }) => (
  <TextInput placeholder={placeholder} className={`fuzzy-search ${className}`} {...props} />
);
