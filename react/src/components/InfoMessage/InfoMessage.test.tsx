import React from 'react';
import { render } from '@testing-library/react';
import { InfoMessage } from './InfoMessage';

describe('<InfoMessage />', () => {
  it('renders without props', () => {
    const { container } = render(<InfoMessage />);
    expect(container).toBeTruthy();
  });
});
