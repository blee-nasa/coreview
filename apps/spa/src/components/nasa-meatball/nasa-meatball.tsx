import Meatball from "./nasa-meatball.svg?react";

export function NasaMeatball({ className }: { className?: string }) {
  return <Meatball role="img" aria-label="NASA" className={className} />;
}
