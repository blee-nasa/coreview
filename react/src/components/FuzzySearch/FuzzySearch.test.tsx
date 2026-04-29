import React from 'react';
import { render } from '@testing-library/react';
import { FuzzySearch } from './FuzzySearch';

describe('<FuzzySearch />', () => {
  it('renders without props', () => {
    const { container } = render(<FuzzySearch />);
    expect(container).toBeTruthy();
  });

  it.todo('displays a popover with search results when the user types');
  it.todo('autofills the input when a search result is selected');
  it.todo('filters search results based on the input value');
  it.todo('returns results that are similar to the input value, not just exact matches');
});
