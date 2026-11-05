import { Badge } from "@components/Badge";

export const DOCUMENT_STATUS_BADGES: Record<string, { text: string; color: string }> = {
  Submitted: { text: "Submitted", color: "var(--color-gray)" },
  "First branch": { text: "First Review", color: "var(--color-primary)" },
  Committee: { text: "Editorial Review", color: "var(--color-primary-alt-darkest)" },
  "Final branch": { text: "Final Review", color: "var(--color-gold)" },
  FastTrack: { text: "Fast-Track", color: "var(--color-gold)" },
  "SRG mgmt": { text: "SRG Management", color: "var(--color-primary)" },
  "SRG Committee": { text: "SRG Committee", color: "var(--color-primary-alt-darkest)" },
  Completed: { text: "Completed", color: "var(--color-success)" },
};

interface DocumentStatusBadgeProps {
  status?: string | null;
}

export const DocumentStatusBadge = ({ status }: DocumentStatusBadgeProps) => {
  const value = status || "Unknown";
  const badge = Object.prototype.hasOwnProperty.call(DOCUMENT_STATUS_BADGES, value)
    ? DOCUMENT_STATUS_BADGES[value]
    : { text: value, color: "var(--color-gray)" };
  return <Badge text={badge.text} color={badge.color} />;
};