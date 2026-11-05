import { Badge } from "@components/Badge";

export const DOCUMENT_ROLE_BADGES: Record<string, { text: string; color: string }> = {
  first: { text: "First Reviewer", color: "var(--color-gray)" },
  "ed. chair": { text: "Editorial Chair", color: "var(--color-gray)" },
  "ed. member": { text: "Editorial Member", color: "var(--color-gray)" },
  final: { text: "Final Reviewer", color: "var(--color-gray)" },
  "SRG-mgmt": { text: "SRG Management", color: "var(--color-gray)" },
};

interface DocumentRoleBadgeProps {
  role?: string | null;
}

export const DocumentRoleBadge = ({ role }: DocumentRoleBadgeProps) => {
  const value = role || "Unknown";
  const badge = Object.prototype.hasOwnProperty.call(DOCUMENT_ROLE_BADGES, value)
    ? DOCUMENT_ROLE_BADGES[value]
    : { text: value, color: "var(--color-gray)" };
  return <Badge text={badge.text} color={badge.color} />;
};