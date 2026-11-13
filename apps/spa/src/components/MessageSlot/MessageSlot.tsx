import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { Notice } from "@components/Notice";
import { cx } from "@services";
import "./MessageSlot.css";

interface MessageSlotProps {
  className?: string;
  /** The longest message this slot shows, which sets its reserved size. */
  placeholder: string;
  /** Usually `Notice`s; render nothing while there is no message. */
  children?: ReactNode;
}

/** Reserves space for inline form messages so they don't shift the layout when they appear. */
export const MessageSlot = ({ className, placeholder, children }: MessageSlotProps) => (
  <div className={cx("MessageSlot", className)}>
    <div className="placeholder" aria-hidden="true">
      <Notice message={placeholder} icon={Info} variant="info" />
    </div>
    <div className="content">{children}</div>
  </div>
);
