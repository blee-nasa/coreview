import React from 'react';
import { render } from '@testing-library/react';
import { DateSelector } from './DateSelector';

describe('<DateSelector />', () => {
  it('renders without props', () => {
    const { container } = render(<DateSelector />);
    expect(container).toBeTruthy();
  });
});
