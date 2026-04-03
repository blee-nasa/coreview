import React from 'react';
import { render } from '@testing-library/react';
import { TestComponent } from './TestComponent';

describe('<TestComponent />', () => {
  it('renders without props', () => {
    const { container } = render(<TestComponent />);
    expect(container).toBeTruthy();
  });
});
