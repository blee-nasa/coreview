import type { LucideIcon } from "lucide-react";
import { cx } from "@services";
import "./Notice.css";

interface NoticeProps {
  message?: string | null;
  icon: LucideIcon;
  variant: "success" | "error" | "loading" | "info";
}

export const Notice = ({ message, icon: Icon, variant }: NoticeProps) => {
  const placeholder = !message;

  return (
    <p className={cx("Notice", variant, placeholder && "placeholder")} role={placeholder ? undefined : variant === "error" ? "alert" : "status"} aria-hidden={placeholder || undefined}>
      <Icon className="icon" size={16} aria-hidden="true" />
      <strong>{message || "Notice"}</strong>
    </p>
  );
};