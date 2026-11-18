import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { Notice } from "@components/Notice";
import { cx } from "@services";
import "./MessageSlot.css";

interface MessageSlotProps {
  className?: string;
  placeholder: string;
  children?: ReactNode;
}

export const MessageSlot = ({ className, placeholder, children }: MessageSlotProps) => (
  <div className={cx("MessageSlot", className)}>
    <div className="placeholder" aria-hidden="true">
      <Notice message={placeholder} icon={Info} variant="info" />
    </div>
    <div className="content">{children}</div>
  </div>
);
