const SectionInfoHeader = ({
  title = "Section Header",
  subtitle = "",
}) => {

  const Subtitle = () => (
    <span className="fst-italic" style={{ fontSize: "smaller" }}>
      {subtitle}
    </span>
  )

  return (
    <h5>
      <a className="btn btn-link btn-lg" href="/">
        <i className="fa fa-info-circle" />
      </a>
      {title}
      {" "}
      <Subtitle />
    </h5>
  )
}

if (typeof module !== "undefined") {
  module.exports = { SectionInfoHeader };
}
