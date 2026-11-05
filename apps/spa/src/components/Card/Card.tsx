import "./Card.css";
interface CardProps {
    className?: string;
    role?: React.AriaRole;
    children?: React.ReactNode;
}
export const Card = ({ className, role, children }: CardProps) => {
    const cardClasses = ["Card", className].filter(Boolean).join(" ");
    return (<div role={role} className={cardClasses}>
      {children}
    </div>);
};
