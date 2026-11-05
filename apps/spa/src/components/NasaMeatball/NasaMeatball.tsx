import Meatball from "./nasa-meatball.svg?react";
export const NasaMeatball = ({ className }: {
    className?: string;
}) => {
    return <Meatball role="img" aria-label="NASA" className={className}/>;
};
