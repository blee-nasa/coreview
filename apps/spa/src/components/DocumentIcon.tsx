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

export interface DocumentIconProps extends Omit<LucideProps, "type"> {
  type?: string | null;
}

export const DocumentIcon = ({ type, className, ...props }: DocumentIconProps) => {
  const Icon = type && Object.prototype.hasOwnProperty.call(DOCUMENT_TYPE_ICONS, type)
    ? DOCUMENT_TYPE_ICONS[type]
    : FileText;
  const labelled = Boolean(props["aria-label"] || props["aria-labelledby"]);
  return (
    <Icon
      size={20}
      aria-hidden={labelled ? undefined : true}
      role={labelled ? "img" : undefined}
      {...props}
      className={["DocumentIcon", className].filter(Boolean).join(" ")}
    />
  );
};