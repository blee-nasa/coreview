import React from 'react';
import { render } from '@testing-library/react';

import { Icon } from './Icon';

describe('<Icon />', () => {
  it('combines a provided className with its own', () => {
    const { container } = render(<Icon name="fa-save" className="custom" />);
    const icon = container.querySelector('i');
    expect(icon?.classList).toContain('custom');
    expect(icon?.classList).toContain('fa-save');
  });
});
