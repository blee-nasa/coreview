import { Info } from "lucide-react";
import { DetailList } from "@components/DetailList";
import { DocumentRoleBadge } from "@components/DocumentRoleBadge";
import { formatDate, formatDateTime, type DocumentDetail } from "@services";
import { DocumentSection } from "./DocumentSection";
import DOCUMENT_CONFIG from "./DocumentPage.json";

const COPY = DOCUMENT_CONFIG.DETAILS;

interface DetailsCardProps {
  detail: DocumentDetail | null;
}

export const DetailsCard = ({ detail }: DetailsCardProps) => {
  const items = [
    {
      label: COPY.YOUR_ROLES,
      value: detail?.viewerRoles.length ? (
        <span className="badges">
          {detail.viewerRoles.map((role) => <DocumentRoleBadge key={role} role={role} />)}
        </span>
      ) : null,
    },
    { label: COPY.SUBMITTED, value: detail && formatDateTime(detail.submittedAt) },
    { label: COPY.DUE_DATE, value: detail?.dueDate ? formatDate(detail.dueDate) : COPY.NO_DUE_DATE },
    { label: COPY.WBS, value: detail?.wbs },
    { label: COPY.AVAILABILITY, value: detail?.availability },
    { label: COPY.CONFERENCE_NAME, value: detail?.conferenceName },
    { label: COPY.CONFERENCE_LOCATION, value: detail?.conferenceLocation },
    { label: COPY.CONFERENCE_DATE, value: detail?.conferenceDate && formatDate(detail.conferenceDate) },
    { label: COPY.PRESENTER, value: detail?.presenter },
    { label: COPY.NOTES, value: detail?.notes, wide: true },
  ];

  return (
    <DocumentSection title={COPY.HEADING} icon={Info}>
      <DetailList items={detail ? items : items.slice(0, 3)} loading={!detail} />
    </DocumentSection>
  );
};
