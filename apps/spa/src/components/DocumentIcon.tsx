import {
  AlignLeft,
  BookMarked,
  BookOpen,
  ClipboardList,
  FilePenLine,
  Files,
  FileText,
  Globe,
  Image,
  Newspaper,
  Presentation,
  Video,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
import { DOCUMENT_TYPE_BADGES } from "@components/DocumentTypeBadge";
import { cx } from "@services";

export const DOCUMENT_TYPE_ICONS: Record<string, LucideIcon> = {
  TM: FileText,
  TP: FilePenLine,
  CR: ClipboardList,
  CP: Files,
  SP: BookMarked,
  Abstract: AlignLeft,
  Journal_article: Newspaper,
  Conf_paper: FileText,
  Conf_poster: Image,
  Conf_presentation: Presentation,
  Video,
  Book: BookOpen,
  Website: Globe,
  Other: FileText,
};

export interface DocumentIconProps extends Omit<LucideProps, "title" | "type"> {
  type?: string | null;
  title?: string;
}

export const DocumentIcon = ({ type, title, className, ...props }: DocumentIconProps) => {
  const Icon = type && Object.prototype.hasOwnProperty.call(DOCUMENT_TYPE_ICONS, type)
    ? DOCUMENT_TYPE_ICONS[type]
    : FileText;
  const labelled = Boolean(props["aria-label"] || props["aria-labelledby"]);
  const tooltip = title ?? (type && Object.prototype.hasOwnProperty.call(DOCUMENT_TYPE_BADGES, type)
    ? DOCUMENT_TYPE_BADGES[type].text
    : undefined);
  return (
    <Icon
      size={20}
      aria-hidden={labelled ? undefined : true}
      role={labelled ? "img" : undefined}
      {...props}
      className={cx("DocumentIcon", className)}
    >
      {tooltip && <title>{tooltip}</title>}
    </Icon>
  );
};