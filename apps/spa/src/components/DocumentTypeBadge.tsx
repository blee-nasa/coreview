import { Badge } from "@components/Badge";

export const DOCUMENT_TYPE_BADGES: Record<string, { text: string; abbreviation: string; color: string }> = {
  TM: { text: "Technical Memo", abbreviation: "TM", color: "var(--color-gray)" },
  TP: { text: "Technical Paper", abbreviation: "TP", color: "var(--color-gray)" },
  CR: { text: "Contractor Report", abbreviation: "CR", color: "var(--color-gray)" },
  CP: { text: "Contractor Proceedings", abbreviation: "CP", color: "var(--color-gray)" },
  SP: { text: "Special Publication", abbreviation: "SP", color: "var(--color-gray)" },
  Abstract: { text: "Abstract", abbreviation: "Abst", color: "var(--color-gray)" },
  Journal_article: { text: "Journal Article", abbreviation: "JA", color: "var(--color-gray)" },
  Conf_paper: { text: "Conference Paper", abbreviation: "CP", color: "var(--color-gray)" },
  Conf_poster: { text: "Conference Poster", abbreviation: "CPost", color: "var(--color-gray)" },
  Conf_presentation: { text: "Conference Presentation", abbreviation: "CPres", color: "var(--color-gray)" },
  Video: { text: "Oral/Visual Presentation", abbreviation: "Vis", color: "var(--color-gray)" },
  Book: { text: "Book/Chapter", abbreviation: "Book", color: "var(--color-gray)" },
  Website: { text: "Website", abbreviation: "Web", color: "var(--color-gray)" },
  Other: { text: "Other", abbreviation: "Other", color: "var(--color-gray)" },
};

interface DocumentTypeBadgeProps {
  type?: string | null;
  compact?: boolean;
}

export const DocumentTypeBadge = ({ type, compact }: DocumentTypeBadgeProps) => {
  const value = type || "Unknown";
  const badge = Object.prototype.hasOwnProperty.call(DOCUMENT_TYPE_BADGES, value)
    ? DOCUMENT_TYPE_BADGES[value]
    : { text: value, abbreviation: value, color: "var(--color-gray)" };
  return <Badge text={compact ? badge.abbreviation : badge.text} color={badge.color} />;
};