import React from 'react';
import { render } from '@testing-library/react';
import { Icon } from './Icon';

describe('<Icon />', () => {
  it('renders without props', () => {
    const { container } = render(<Icon />);
    expect(container).toBeTruthy();
  });
});
