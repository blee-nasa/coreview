import { useId, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@components/Card";
import { SectionHeading } from "@components/SectionHeading";

interface DocumentSectionProps {
  className?: string;
  title: string;
  icon: LucideIcon;
  count?: number | null;
  children: ReactNode;
}

export const DocumentSection = ({ className, title, icon, count, children }: DocumentSectionProps) => {
  const headingId = useId();
  return (
    <section className={className} aria-labelledby={headingId}>
      <SectionHeading id={headingId} icon={icon} count={count}>{title}</SectionHeading>
      <Card>{children}</Card>
    </section>
  );
};
