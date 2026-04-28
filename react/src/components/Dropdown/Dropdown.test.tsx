import React from 'react';
import { render } from '@testing-library/react';
import { Dropdown } from './Dropdown';

describe('<Dropdown />', () => {
  it('renders without props', () => {
    const { container } = render(<Dropdown />);
    expect(container).toBeTruthy();
  });

  it.todo('passes onChange event values to the parent component via state hook', () => {

  });
});
