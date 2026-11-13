import { useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { VERSION_TAG_BADGES, VersionTagBadge } from "@components/VersionTagBadge";
import { cx, type VersionTag } from "@services";
import DOCUMENT_CONFIG from "../DocumentPage.json";
import "./VersionTagPicker.css";

const COPY = DOCUMENT_CONFIG.VERSION_TAG;
const TAGS = Object.keys(VERSION_TAG_BADGES) as VersionTag[];

interface VersionTagPickerProps {
  tag: VersionTag | null;
  busy?: boolean;
  onChange: (tag: VersionTag | null) => void;
}

export const VersionTagPicker = ({ tag, busy = false, onChange }: VersionTagPickerProps) => {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    // Fixed positioning escapes the table's scroll container, so close rather than drift on scroll or resize.
    const summary = detailsRef.current?.querySelector("summary");
    const rect = summary?.getBoundingClientRect();
    if (rect) setPosition({ top: rect.bottom + 4, left: rect.left });
    const close = () => setOpen(false);
    const closeOutside = (event: PointerEvent) => {
      if (!detailsRef.current?.contains(event.target as Node)) close();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      summary?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const choose = (value: VersionTag | null) => {
    setOpen(false);
    detailsRef.current?.querySelector("summary")?.focus();
    if (value !== tag) onChange(value);
  };

  return (
    <details
      ref={detailsRef}
      className={cx("VersionTagPicker", busy && "busy")}
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary
        aria-busy={busy || undefined}
        onClick={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        {tag ? <VersionTagBadge tag={tag} /> : <span className="unset">{COPY.SET}</span>}
        <ChevronDown className="chevron" size={14} aria-hidden="true" />
      </summary>
      <div className="menu" role="group" aria-label={COPY.MENU_LABEL} style={position ?? undefined}>
        {TAGS.map((value) => (
          <button key={value} type="button" aria-pressed={tag === value} onClick={() => choose(value)}>
            <VersionTagBadge tag={value} />
          </button>
        ))}
        <button type="button" className="none" aria-pressed={!tag} onClick={() => choose(null)}>
          {COPY.NONE}
        </button>
      </div>
    </details>
  );
};
