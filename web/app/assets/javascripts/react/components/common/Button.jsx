
const Button = ({
  title = "OK",
  className = "btn-primary",
  icon = false,
  onClick = () => { },
  ...props
}) => {
  const classNames = [
    "btn",
    "pull-left",
    ...className.split(" ")
  ].join(" ");

  const hasTitle = title && !!title.length;

  const handleClick = event => {
    event.preventDefault();
    onClick(event);
  }

  return (
    <button
      onClick={handleClick}
      className={classNames}
      {...props}
    >
      {!icon ? null : (<Icon name={icon} className={hasTitle ? "me-2" : null} />)}
      {title || ""}
    </button>
  )
}

if (typeof module !== "undefined") {
  module.exports = { Button };
}
