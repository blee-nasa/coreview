import { DocumentTable } from "@components/DocumentTable";

export const DocumentTableExample = () => (
  <div className="item">
    <h3>&lt;DocumentTable /&gt;</h3>
    <DocumentTable
      docs={[{ id: 1, title: "Composite panel study: composite fatigue", authors: [{ id: 1, name: "Alex Rivera" }] }]}
      highlights={{ title: "composite", authors: "rivera" }}
    />
    <DocumentTable
      compact
      docs={[{ id: 2, title: "Compact mode truncates long titles and shows the full title on hover: thermal protection system qualification report", authors: [{ id: 2, name: "Jordan Lee" }] }]}
      matchHighlights={new Map([[2, { title: [[0, 11]] }]])}
    />
  </div>
);
