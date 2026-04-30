import React from 'react';
import { render } from '@testing-library/react';
import { TextInput } from './TextInput';

describe('<TextInput />', () => {
  it('renders without props', () => {
    const { container } = render(<TextInput />);
    expect(container).toBeTruthy();
  });

  it.todo('shows a character count vs max length if max length is set');
  it.todo('passes onChange event values to the parent component via state hook');
});
