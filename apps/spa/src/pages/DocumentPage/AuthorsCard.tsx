import { PenLine } from "lucide-react";
import { DataTable, type DataTableColumn } from "@components/DataTable";
import type { DocumentDetail } from "@services";
import { DocumentSection } from "./DocumentSection";
import DOCUMENT_CONFIG from "./DocumentPage.json";

const COPY = DOCUMENT_CONFIG.AUTHORS;

type Author = DocumentDetail["authors"][number];

const COLUMNS: DataTableColumn<Author>[] = [
  { key: "name", header: COPY.NAME, render: ({ name }) => name || "-", wrap: true },
  { key: "affiliation", header: COPY.AFFILIATION, render: ({ affiliation }) => affiliation || "-", wrap: true },
  { key: "email", header: COPY.EMAIL, render: ({ email }) => email ? <a href={`mailto:${email}`}>{email}</a> : "-" },
];

interface AuthorsCardProps {
  detail: DocumentDetail | null;
}

export const AuthorsCard = ({ detail }: AuthorsCardProps) => (
  <DocumentSection title={COPY.HEADING} icon={PenLine} count={detail?.authors.length}>
    <DataTable
      label={COPY.HEADING}
      loadingLabel={COPY.LOADING}
      columns={COLUMNS}
      rows={detail?.authors ?? null}
      rowKey={({ id }) => id}
      empty={COPY.EMPTY}
      skeletonRows={2}
    />
  </DocumentSection>
);
