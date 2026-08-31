import React from 'react';
import { ReactComponent } from '../ReactComponent';

export const Bullet = ({ className }: { className?: string }) => (
  <ReactComponent tag="span">
    <span className={className}>{' '}·{' '}</span>
  </ReactComponent>
);
