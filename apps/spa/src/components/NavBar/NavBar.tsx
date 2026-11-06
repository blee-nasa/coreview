import "./NavBar.css";
import { Link } from "@components/Link";
interface NavBarProps {
  className?: string;
}
export const NavBar = ({ className }: NavBarProps) => {
  const navBarClasses = ["NavBar", className].filter(Boolean).join(" ");
  return (
    <nav className={navBarClasses}>
      <Link to="/">Home</Link> <Link to="/changelog">Changelog</Link>
    </nav>
  );
};
