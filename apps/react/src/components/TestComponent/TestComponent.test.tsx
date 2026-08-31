import React from 'react';
import { render } from '@testing-library/react';
import { TestComponent } from './TestComponent';

describe('<TestComponent />', () => {
  it('renders without props', () => {
    const { container } = render(<TestComponent />);
    expect(container).toBeTruthy();
  });

  it('combines a provided className with its own', () => {
    const { container } = render(<TestComponent className="custom" />);
    expect(container.querySelector('div.custom')).toBeTruthy();
  });
});
