import React from 'react';
import { render } from '@testing-library/react';
import { StrivesTable } from './StrivesTable';

describe('<StrivesTable />', () => {
  it('renders without props', () => {
    const { container } = render(<StrivesTable />);
    expect(container).toBeTruthy();
  });
});
