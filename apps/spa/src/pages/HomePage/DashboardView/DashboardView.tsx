import { useEffect, useState } from "react";
import "./DashboardView.css";
import { DocumentTable } from "@components/DocumentTable";
import { getDocuments, type DocumentSummary } from "@services";

export const DashboardView = () => {
  const [docs, setDocs] = useState<DocumentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getDocuments(controller.signal)
      .then((documents) => {
        if (!controller.signal.aborted) setDocs(documents);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Unable to load documents.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="DashboardView">
      {loading ? (
        <p role="status">Loading documents...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <DocumentTable docs={docs} />
      )}
    </div>
  );
};
