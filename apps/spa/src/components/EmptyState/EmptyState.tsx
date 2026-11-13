import type { LucideIcon } from "lucide-react";
import "./EmptyState.css";

interface EmptyStateProps {
  icon: LucideIcon;
  children: React.ReactNode;
}

export const EmptyState = ({ icon: Icon, children }: EmptyStateProps) => (
  <div className="EmptyState">
    <Icon className="icon" aria-hidden="true" />
    {children}
  </div>
);
