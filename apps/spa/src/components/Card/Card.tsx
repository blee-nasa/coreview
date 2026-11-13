import "./Card.css";
import { cx } from "@services";
interface CardProps {
  className?: string;
  role?: React.AriaRole;
  children?: React.ReactNode;
}
export const Card = ({ className, role, children }: CardProps) => (
  <div role={role} className={cx("Card", className)}>
    {children}
  </div>
);
