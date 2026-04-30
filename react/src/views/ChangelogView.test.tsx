import React from 'react';
import { render } from '@testing-library/react';
import { ChangelogView } from './ChangelogView';

describe('<ChangelogView />', () => {
  it('renders without props', () => {
    const { container } = render(<ChangelogView />);
    expect(container).toBeTruthy();
  });
});
