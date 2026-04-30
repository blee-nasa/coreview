import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Header } from './Header';
import { ApplicationService } from '../api/Application.service';

describe('<Header />', () => {
  it('renders without props', () => {
    const { container } = render(<Header />);
    expect(container).toBeTruthy();
  });

  it('displays the application display name', () => {
    render(<Header />);
    expect(screen.getByText(new RegExp(ApplicationService.getAppName()))).toBeTruthy();
  });

  describe('branch name', () => {
    afterEach(() => {
      delete document.body.dataset.app;
    });

    it('displays the short branch name from data-app', () => {
      document.body.dataset.app = JSON.stringify({ branchNameShort: 'MY_BRANCH', relativeUrl: '' });
      render(<Header />);
      expect(screen.getByText(/MY_BRANCH/)).toBeTruthy();
    });
  });

  describe('dashboard navigation', () => {
    let assignMock: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      assignMock = vi.fn();
      Object.defineProperty(window, 'location', {
        value: { ...window.location, assign: assignMock },
        writable: true,
        configurable: true,
      });
    });

    afterEach(() => {
      delete document.body.dataset.app;
    });

    it('navigates to the dashboard root when the name is clicked', () => {
      document.body.dataset.app = JSON.stringify({ relativeUrl: '', branchNameShort: 'NO_BRANCH' });
      render(<Header />);
      fireEvent.click(screen.getByText(new RegExp(ApplicationService.getAppName())));
      expect(assignMock).toHaveBeenCalledWith('/');
    });

    it('prepends the relative URL when navigating to the dashboard', () => {
      document.body.dataset.app = JSON.stringify({ relativeUrl: '/ddtr_review', branchNameShort: 'NO_BRANCH' });
      render(<Header />);
      fireEvent.click(screen.getByText(new RegExp(ApplicationService.getAppName())));
      expect(assignMock).toHaveBeenCalledWith('/ddtr_review/');
    });
  });
});
