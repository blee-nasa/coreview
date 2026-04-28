import React from 'react';
import { render } from '@testing-library/react';
import { TextArea } from './TextArea';

describe('<TextArea />', () => {
  it('renders without props', () => {
    const { container } = render(<TextArea />);
    expect(container).toBeTruthy();
  });

  it.todo('shows a character count vs max length if max length is set');
  it.todo('passes onChange event values to the parent component via state hook');
});
