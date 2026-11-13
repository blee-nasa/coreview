import "./NavBar.css";
import { Link } from "@components/Link";
import { cx } from "@services";
interface NavBarProps {
  className?: string;
}
export const NavBar = ({ className }: NavBarProps) => {
  const navBarClasses = cx("NavBar", className);
  return (
    <nav className={navBarClasses}>
      <Link to="/">Home</Link> <Link to="/changelog">Changelog</Link>
    </nav>
  );
};
