
const Submit = ({
  title = "Submit",
  callback = () => { },
  ...props
}) => {

  const handleClick = event => {
    event.preventDefault();
    callback();
  }

  return (
    <input
      className="btn btn-primary pull-left"
      type="submit"
      value={title}
      onClick={handleClick}
      {...props}
    />
  )
}