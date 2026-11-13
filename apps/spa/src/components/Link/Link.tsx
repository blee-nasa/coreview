import "./Link.css";
import "../Button/Button.css";
import { Link as RouterLink } from "react-router";
import { cx } from "@services";
interface LinkProps {
  to: string;
  className?: string;
  /** Styles the link as a `Button` of this variant. */
  variant?: "primary" | "secondary";
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  children?: React.ReactNode;
}
export const Link = ({ to, className, variant, target, rel, onClick, children }: LinkProps) => {
  const linkClasses = cx("Link", variant && `Button ${variant}`, className);
  if (isExternal(to)) {
    return (
      <a href={to} className={linkClasses} target={target} rel={rel} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <RouterLink to={to} className={linkClasses} target={target} rel={rel} onClick={onClick}>
      {children}
    </RouterLink>
  );
};
const isExternal = (to: string) => {
  return /^[a-z]+:/i.test(to);
};
