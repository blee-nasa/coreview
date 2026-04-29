import React from 'react';
import { render } from '@testing-library/react';
import { FormSection } from './FormSection';

describe('<FormSection />', () => {
  it('renders without props', () => {
    const { container } = render(<FormSection />);
    expect(container).toBeTruthy();
  });
});
