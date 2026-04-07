import React from 'react';
import { render, screen } from '@testing-library/react';
import { Author } from './Author';

describe('<Author />', () => {
  it('renders without props', () => {
    const { container } = render(<Author />);
    expect(container).toBeTruthy();
  });

  it('renders email as a mailto link', () => {
    render(<Author name="Ada Lovelace" email="ada@nasa.gov" />);
    const link = screen.getByRole('link', { name: 'ada@nasa.gov' });
    expect(link.getAttribute('href')).toBe('mailto:ada@nasa.gov');
  });
});