import React from 'react';

export const TestComponent = ({
  message = "Message from Rails",
  ...props
}) => {
  return <div>Hello from React! "{message}"</div>
}


/** React component usage in Rails:
 *  
 *  <%= react_component( 'TestComponent', { message: "Message from Rails" } ) %>
 */
