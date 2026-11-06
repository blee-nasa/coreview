import { useId, type ReactNode } from "react";
import "./Tooltip.css";

interface TooltipProps {
  message: string;
  children: ReactNode;
}

export const Tooltip = ({ message, children }: TooltipProps) => {
  const tooltipId = useId();

  return (
    <span className="Tooltip" tabIndex={0} aria-describedby={tooltipId}>
      {children}
      <span id={tooltipId} className="tooltip" role="tooltip">{message}</span>
    </span>
  );
};