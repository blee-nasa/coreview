import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { FuzzySearch } from './FuzzySearch';

type Researcher = { name: string; affiliation: string };

const researchers: Researcher[] = [
  { name: 'Alice Johnson', affiliation: 'Aeronautics Division' },
  { name: 'Bob Martinez', affiliation: 'Structures Lab' },
  { name: 'Carol White', affiliation: 'Computational Sciences' },
];

const defaultProps = {
  items: researchers,
  searchKeys: ['name', 'affiliation'] as (keyof Researcher)[],
  renderResult: (r: Researcher) => <span>{r.name}</span>,
  onSelect: () => { },
};

describe('<FuzzySearch />', () => {
  it('renders without props', () => {
    const { container } = render(<FuzzySearch />);
    expect(container).toBeTruthy();
  });

  it('displays a popover with search results when the user types', () => {
    render(<FuzzySearch {...defaultProps} />);
    const input = screen.getByRole('textbox');

    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.change(input, { target: { value: 'Alice' } });

    expect(screen.getByRole('listbox')).toBeTruthy();
    expect(screen.getByText('Alice Johnson')).toBeTruthy();
  });

  it('autofills the input when a search result is selected', () => {
    const onSelect = vi.fn();
    render(<FuzzySearch {...defaultProps} onSelect={onSelect} />);
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: 'Alice' } });
    fireEvent.click(screen.getByText('Alice Johnson'));

    expect(onSelect).toHaveBeenCalledWith(researchers[0]);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('filters search results based on the input value', () => {
    render(<FuzzySearch {...defaultProps} />);
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: 'Bob' } });

    expect(screen.getByText('Bob Martinez')).toBeTruthy();
    expect(screen.queryByText('Alice Johnson')).toBeNull();
    expect(screen.queryByText('Carol White')).toBeNull();
  });

  it('returns results that are similar to the input value, not just exact matches', () => {
    render(<FuzzySearch {...defaultProps} />);
    const input = screen.getByRole('textbox');

    // 'Alic' is not an exact match but should still find Alice Johnson
    fireEvent.change(input, { target: { value: 'Alic' } });

    expect(screen.getByText('Alice Johnson')).toBeTruthy();
  });
});
