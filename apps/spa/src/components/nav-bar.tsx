import { Link } from "@components/link";

interface NavBarProps {
  className?: string;
}

export const NavBar = ({ className }: NavBarProps) => {
  const navBarClasses = [classes.navBar, className].filter(Boolean).join(" ");

  return (
    <nav className={navBarClasses}>
      <Link to="/">Home</Link> <Link to="/changelog">Changelog</Link>
    </nav>
  );
};

const classes = {
  navBar: [
    "flex",
    "placeholder-class",
    "placeholder-class-two",
    "placeholder-class-three",
  ].join(" "),
};
