import React from 'react';
import { render } from '@testing-library/react';
import { Search } from './Search';

describe('<Search />', () => {
  it('renders without props', () => {
    const { container } = render(<Search />);
    expect(container).toBeTruthy();
  });
});
