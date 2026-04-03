import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AssignmentsView } from './AssignmentsView';

describe('<AssignmentsView />', () => {
  it('renders without props', () => {
    const { container } = render(<AssignmentsView />);
    expect(container).toBeTruthy();
  });

  it('navigates to /assignments when Go Back is clicked', () => {
    const assignMock = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { ...window.location, assign: assignMock },
      writable: true,
      configurable: true,
    });
    render(<AssignmentsView />);
    fireEvent.click(screen.getByRole('button', { name: /go back/i }));
    expect(assignMock).toHaveBeenCalledWith('/assignments');
  });
});
