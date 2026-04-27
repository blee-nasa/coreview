import React from 'react';
import { render } from '@testing-library/react';
import { NewDocumentView } from './NewDocumentView';

describe('<NewDocumentView />', () => {
  it('renders without props', () => {
    const { container } = render(<NewDocumentView />);
    expect(container).toBeTruthy();
  });
});
