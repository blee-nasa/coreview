import React from 'react';
import { render } from '@testing-library/react';
import { Modal } from './Modal';

describe('<Modal />', () => {
  it('renders without props', () => {
    const { container } = render(<Modal />);
    expect(container).toBeTruthy();
  });

  it('shows the modal if uncontrolled by show prop', () => {
    const { queryByText } = render(<Modal />);
    expect(queryByText('Modal Title')).toBeTruthy();
  });
});
