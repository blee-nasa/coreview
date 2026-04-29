import React from 'react';
import { render } from '@testing-library/react';
import { AuthorSelector } from './AuthorSelector';

describe('<AuthorSelector />', () => {
  it('renders without props', () => {
    const { container } = render(<AuthorSelector />);
    expect(container).toBeTruthy();
  });


});
