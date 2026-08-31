import React from 'react';
import { ReactComponent } from '../ReactComponent';

export const Bullet = ({ className }: { className?: string }) => (
  <ReactComponent inline>
    <span className={className}>{' '}·{' '}</span>
  </ReactComponent>
);
