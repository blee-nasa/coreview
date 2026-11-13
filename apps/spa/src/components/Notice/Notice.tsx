import type { LucideIcon } from "lucide-react";
import "./Notice.css";

interface NoticeProps {
  message?: string | null;
  icon: LucideIcon;
  variant: "success" | "error" | "loading" | "info";
}

export const Notice = ({ message, icon: Icon, variant }: NoticeProps) => {
  const placeholder = !message;
  const classes = ["Notice", variant, placeholder && "placeholder"]
    .filter(Boolean)
    .join(" ");

  return (
    <p className={classes} role={placeholder ? undefined : variant === "error" ? "alert" : "status"} aria-hidden={placeholder || undefined}>
      <Icon className="icon" size={16} aria-hidden="true" />
      <strong>{message || "Notice"}</strong>
    </p>
  );
};