
const TestComponent = ({ message, ...props }) => {
  console.log({ props })

  return <div>Hello from React! "{message}"</div>
}


/** React component usage in Rails:
 *  
 *  <%= react_component( 'TestComponent', { message: "Message from Rails" } ) %>
 */

if (typeof module !== "undefined") {
  module.exports = { TestComponent };
}
