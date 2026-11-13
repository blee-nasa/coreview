import { History } from "lucide-react";
import { Timeline, type TimelineItem } from "@components/Timeline";
import { formatDateTime, type DocumentDetail } from "@services";
import { DocumentSection } from "./DocumentSection";
import DOCUMENT_CONFIG from "./DocumentPage.json";

const COPY = DOCUMENT_CONFIG.TIMELINE;

type EventType = DocumentDetail["events"][number]["type"];

const eventLabel = (type: EventType, srg: boolean) =>
  (srg && COPY.SRG_EVENTS[type as keyof typeof COPY.SRG_EVENTS]) || COPY.EVENTS[type] || type;

const timelineItems = (detail: DocumentDetail): TimelineItem[] => {
  const items: TimelineItem[] = [
    { key: "submitted", label: COPY.SUBMITTED, date: formatDateTime(detail.submittedAt), dateTime: detail.submittedAt },
    ...detail.events.map(({ type, at }, index) => ({
      key: index,
      label: eventLabel(type, detail.srg),
      date: at ? formatDateTime(at) : "-",
      dateTime: at ?? undefined,
    })),
  ];
  items[items.length - 1].current = true;
  return items;
};

interface TimelineCardProps {
  detail: DocumentDetail | null;
}

export const TimelineCard = ({ detail }: TimelineCardProps) => (
  <DocumentSection title={COPY.HEADING} icon={History}>
    <Timeline items={detail && timelineItems(detail)} loadingLabel={COPY.LOADING} />
  </DocumentSection>
);
