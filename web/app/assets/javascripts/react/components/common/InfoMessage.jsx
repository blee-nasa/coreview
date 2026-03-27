const InfoMessage = ({
  emoji = ℹ️,
  message = "",
  style = {},
  ...props
}) => {
  const hasMessage = !!("" + message).length;

  return (
    <div style={{ opacity: hasMessage ? null : 0, ...style }} {...props}>
      <span>
        {emoji}
        {" "}
        <em><small>{message || " "}</small></em>
      </span>
    </div>
  )
}

if (typeof module !== "undefined") {
  module.exports = { InfoMessage };
}
