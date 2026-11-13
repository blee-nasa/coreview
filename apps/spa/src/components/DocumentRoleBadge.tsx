import { Badge, badgeFor, type BadgeConfig } from "@components/Badge";

export const DOCUMENT_ROLE_BADGES: Record<string, BadgeConfig> = {
  contact: { text: "Point of Contact", abbreviation: "Contact", color: "var(--color-primary)" },
  first: { text: "First Reviewer", abbreviation: "First", color: "var(--color-gray)" },
  "ed. chair": { text: "Editorial Chair", abbreviation: "Ed. Chair", color: "var(--color-gray)" },
  "ed. member": { text: "Editorial Member", abbreviation: "Ed. Member", color: "var(--color-gray)" },
  final: { text: "Final Reviewer", abbreviation: "Final", color: "var(--color-gray)" },
  "SRG-mgmt": { text: "SRG Management", abbreviation: "SRG Mgmt", color: "var(--color-gray)" },
};

interface DocumentRoleBadgeProps {
  role?: string | null;
  compact?: boolean;
}

export const DocumentRoleBadge = ({ role, compact }: DocumentRoleBadgeProps) => {
  const badge = badgeFor(DOCUMENT_ROLE_BADGES, role);
  return <Badge text={compact ? badge.abbreviation : badge.text} color={badge.color} />;
};