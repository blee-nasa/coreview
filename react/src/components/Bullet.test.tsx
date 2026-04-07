import React from 'react';
import { render, screen } from '@testing-library/react';
import { Bullet } from './Bullet';

describe('<Bullet />', () => {
  it('renders the bullet character', () => {
    render(<Bullet />);
    expect(screen.getByText('·')).toBeTruthy();
  });
});