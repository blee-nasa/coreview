import React from 'react';
import { ReactComponent } from '../ReactComponent';

export const TestComponent = ({
  message = "Message from Rails",
  className,
  ...props
}) => {
  return (
    <ReactComponent>
      <div className={className}>Hello from React! "{message}"</div>
    </ReactComponent>
  )
}
