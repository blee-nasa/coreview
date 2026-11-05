import "./Link.css";
import { Link as RouterLink } from "react-router";
interface LinkProps {
    to: string;
    className?: string;
    target?: React.HTMLAttributeAnchorTarget;
    rel?: string;
    onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
    children?: React.ReactNode;
}
export const Link = ({ to, className, target, rel, onClick, children }: LinkProps) => {
    const linkClasses = ["Link", className].filter(Boolean).join(" ");
    if (isExternal(to)) {
        return (<a href={to} className={linkClasses} target={target} rel={rel} onClick={onClick}>
        {children}
      </a>);
    }
    return (<RouterLink to={to} className={linkClasses} target={target} rel={rel} onClick={onClick}>
      {children}
    </RouterLink>);
};
const isExternal = (to: string) => {
    return /^[a-z]+:/i.test(to);
};
