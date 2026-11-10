import { DocumentTable } from "@components/DocumentTable";

export const DocumentTableExample = () => (
  <div className="item">
    <h3>&lt;DocumentTable /&gt;</h3>
    <DocumentTable
      docs={[{ id: 1, title: "Composite panel study: composite fatigue", authors: [{ id: 1, name: "Alex Rivera" }] }]}
      highlights={{ title: "composite", authors: "rivera" }}
    />
  </div>
);
