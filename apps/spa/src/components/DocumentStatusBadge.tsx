import { Badge, badgeFor, type BadgeConfig } from "@components/Badge";

export const DOCUMENT_STATUS_BADGES: Record<string, BadgeConfig> = {
  Submitted: { text: "Submitted", abbreviation: "Submit", color: "var(--color-gray)" },
  "First branch": { text: "First Review", abbreviation: "First", color: "var(--color-primary)" },
  Committee: { text: "Editorial Review", abbreviation: "Editorial", color: "var(--color-primary-alt-darkest)" },
  "Final branch": { text: "Final Review", abbreviation: "Final", color: "var(--color-gold)" },
  FastTrack: { text: "Fast-Track", abbreviation: "Fast", color: "var(--color-gold)" },
  "SRG mgmt": { text: "SRG Management", abbreviation: "SRG Mgmt", color: "var(--color-primary)" },
  "SRG Committee": { text: "SRG Committee", abbreviation: "SRG Comm", color: "var(--color-primary-alt-darkest)" },
  Completed: { text: "Completed", abbreviation: "Done", color: "var(--color-success)" },
};

interface DocumentStatusBadgeProps {
  status?: string | null;
  compact?: boolean;
}

export const DocumentStatusBadge = ({ status, compact }: DocumentStatusBadgeProps) => {
  const badge = badgeFor(DOCUMENT_STATUS_BADGES, status);
  return <Badge text={compact ? badge.abbreviation : badge.text} color={badge.color} />;
};