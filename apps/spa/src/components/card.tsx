interface CardProps {
  className?: string;
  role?: React.AriaRole;
  children?: React.ReactNode;
}

export const Card = ({ className, role, children }: CardProps) => {
  const cardClasses = [classes.card, className].filter(Boolean).join(" ");

  return (
    <div role={role} className={cardClasses}>
      {children}
    </div>
  );
};

const classes = {
  card: ["rounded-md", "border", "border-gray-lighter", "bg-white", "shadow-md", "p-6"].join(" "),
};
