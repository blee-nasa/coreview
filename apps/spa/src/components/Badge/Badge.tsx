import type { CSSProperties } from "react";
import "./Badge.css";

interface BadgeProps {
  text: string;
  color: string;
}

export const Badge = ({ text, color }: BadgeProps) => (
  <span className="Badge" style={{ "--badge-color": color } as CSSProperties} title={text}>
    {text}
  </span>
);