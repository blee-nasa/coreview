import { Badge } from "@components/Badge";

export const DOCUMENT_TYPE_BADGES: Record<string, { text: string; color: string }> = {
  TM: { text: "Technical Memo", color: "var(--color-gray)" },
  TP: { text: "Technical Paper", color: "var(--color-gray)" },
  CR: { text: "Contractor Report", color: "var(--color-gray)" },
  CP: { text: "Contractor Proceedings", color: "var(--color-gray)" },
  SP: { text: "Special Publication", color: "var(--color-gray)" },
  Abstract: { text: "Abstract", color: "var(--color-gray)" },
  Journal_article: { text: "Journal Article", color: "var(--color-gray)" },
  Conf_paper: { text: "Conference Paper", color: "var(--color-gray)" },
  Conf_poster: { text: "Conference Poster", color: "var(--color-gray)" },
  Conf_presentation: { text: "Conference Presentation", color: "var(--color-gray)" },
  Video: { text: "Oral/Visual Presentation", color: "var(--color-gray)" },
  Book: { text: "Book/Chapter", color: "var(--color-gray)" },
  Website: { text: "Website", color: "var(--color-gray)" },
  Other: { text: "Other", color: "var(--color-gray)" },
};

interface DocumentTypeBadgeProps {
  type?: string | null;
}

export const DocumentTypeBadge = ({ type }: DocumentTypeBadgeProps) => {
  const value = type || "Unknown";
  const badge = Object.prototype.hasOwnProperty.call(DOCUMENT_TYPE_BADGES, value)
    ? DOCUMENT_TYPE_BADGES[value]
    : { text: value, color: "var(--color-gray)" };
  return <Badge text={badge.text} color={badge.color} />;
};