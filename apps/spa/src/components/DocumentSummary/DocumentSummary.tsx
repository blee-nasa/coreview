import type { ComponentProps } from "react";
import { Card } from "@components/Card";
import { DetailList, type DetailItem } from "@components/DetailList";
import { DocumentHeader } from "@components/DocumentHeader";
import "./DocumentSummary.css";

type DocumentSummaryProps = Pick<ComponentProps<typeof DocumentHeader>, "category" | "typeLabel" | "subject" | "title" | "authors" | "missing"> & {
  heading: string;
  details: DetailItem[];
  loading?: boolean;
};

export const DocumentSummary = ({ heading, details, loading = false, ...header }: DocumentSummaryProps) => (
  <Card className="DocumentSummary">
    <h2>{heading}</h2>
    <DocumentHeader level={3} loading={loading} {...header} />
    <DetailList items={details} loading={loading} />
  </Card>
);
