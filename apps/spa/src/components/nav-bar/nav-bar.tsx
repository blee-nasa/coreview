import { Link } from "react-router";

export function NavBar() {
  return (
    <nav>
      <Link to="/">Home</Link> <Link to="/changelog">Changelog</Link>
    </nav>
  );
}
