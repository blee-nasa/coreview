import { DocumentSummary } from "@components/DocumentSummary";

export const DocumentSummaryExample = () => (
  <div className="item">
    <h3>&lt;DocumentSummary /&gt;</h3>
    <div className="column">
      <DocumentSummary
        heading="Summary"
        category="Conf_paper"
        typeLabel="Conference Paper"
        subject="General Engineering"
        title="Closed-Loop Greenhouse Air Quality Measurements"
        authors={["Aerith Gainsborough", "Barret Wallace"]}
        details={[
          { label: "Due date", value: "Dec 1, 2026" },
          { label: "WBS", value: "123456.02.01" },
          { label: "Availability", value: "Publicly Available" },
          { label: "Notes", value: "Please review the revised figures.", wide: true },
        ]}
      />
      <DocumentSummary
        heading="Summary"
        missing={{ type: "No type selected", subject: "No subject selected", title: "No title provided", authors: "No authors provided" }}
        details={[{ label: "Due date", value: "None" }]}
      />
      <DocumentSummary
        heading="Summary"
        loading
        details={[{ label: "Stage" }, { label: "Due date" }, { label: "WBS" }, { label: "Notes", wide: true }]}
      />
    </div>
  </div>
);
