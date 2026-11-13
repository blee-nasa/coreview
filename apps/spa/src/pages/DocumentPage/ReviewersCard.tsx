import { Users } from "lucide-react";
import { DataTable, type DataTableColumn } from "@components/DataTable";
import { DocumentRoleBadge } from "@components/DocumentRoleBadge";
import type { DocumentDetail } from "@services";
import { DocumentSection } from "./DocumentSection";
import DOCUMENT_CONFIG from "./DocumentPage.json";

const COPY = DOCUMENT_CONFIG.REVIEWERS;

type Person = DocumentDetail["reviewers"][number];

const COLUMNS: DataTableColumn<Person>[] = [
  { key: "role", header: COPY.ROLE, render: ({ role }) => <DocumentRoleBadge role={role} />, skeleton: "pill" },
  { key: "name", header: COPY.NAME, render: ({ name }) => name, wrap: true },
  { key: "email", header: COPY.EMAIL, render: ({ email }) => <a href={`mailto:${email}`}>{email}</a> },
];

interface ReviewersCardProps {
  detail: DocumentDetail | null;
}

export const ReviewersCard = ({ detail }: ReviewersCardProps) => {
  const people = detail && [
    ...(detail.contact ? [{ role: "contact", ...detail.contact }] : []),
    ...detail.reviewers,
  ];
  return (
    <DocumentSection title={COPY.HEADING} icon={Users} count={detail?.reviewers.length}>
      <DataTable
        label={COPY.HEADING}
        loadingLabel={COPY.LOADING}
        columns={COLUMNS}
        rows={people}
        rowKey={({ role, email }) => `${role}:${email}`}
        empty={COPY.EMPTY}
      />
    </DocumentSection>
  );
};
