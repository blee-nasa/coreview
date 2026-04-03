import React from 'react';
import { render } from '@testing-library/react';
import { Button } from './Button';

describe('<Button />', () => {
  it('renders without props', () => {
    const { container } = render(<Button />);
    expect(container).toBeTruthy();
  });
});
