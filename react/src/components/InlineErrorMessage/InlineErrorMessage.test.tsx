import React from 'react';
import { render } from '@testing-library/react';
import { InlineErrorMessage } from './InlineErrorMessage';

describe('<InlineErrorMessage />', () => {
  it('renders without props', () => {
    const { container } = render(<InlineErrorMessage />);
    expect(container).toBeTruthy();
  });
});
