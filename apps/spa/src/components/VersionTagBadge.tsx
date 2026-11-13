import { Badge, badgeFor, type BadgeConfig } from "@components/Badge";

export const VERSION_TAG_BADGES: Record<string, BadgeConfig> = {
  branch_approved: { text: "Branch Approved", abbreviation: "Branch", color: "var(--color-primary-alt-darkest)" },
  strives_approved: { text: "STRIVES Approved", abbreviation: "STRIVES", color: "var(--color-primary-darker)" },
  submitted_to_journal: { text: "Submitted to Journal", abbreviation: "Submitted", color: "var(--color-gold)" },
  accepted_by_journal: { text: "Accepted by Journal", abbreviation: "Accepted", color: "var(--color-success)" },
};

interface VersionTagBadgeProps {
  tag?: string | null;
  compact?: boolean;
}

export const VersionTagBadge = ({ tag, compact }: VersionTagBadgeProps) => {
  const badge = badgeFor(VERSION_TAG_BADGES, tag);
  return <Badge text={compact ? badge.abbreviation : badge.text} color={badge.color} />;
};
