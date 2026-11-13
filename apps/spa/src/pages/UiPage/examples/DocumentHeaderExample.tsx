import { DocumentHeader } from "@components/DocumentHeader";
import { DocumentStatusBadge } from "@components/DocumentStatusBadge";

export const DocumentHeaderExample = () => (
  <div className="item">
    <h3>&lt;DocumentHeader /&gt;</h3>
    <div className="column">
      <DocumentHeader
        level={2}
        category="Conf_paper"
        typeLabel="Conference Paper"
        subject="General Engineering"
        title="Closed-Loop Greenhouse Air Quality Measurements"
        authors={["Aerith Gainsborough", "Barret Wallace"]}
      >
        <DocumentStatusBadge status="Final branch" />
      </DocumentHeader>
      <DocumentHeader
        level={3}
        missing={{ type: "No type selected", subject: "No subject selected", title: "Untitled document", authors: "No authors" }}
      />
      <DocumentHeader level={2} loading />
    </div>
  </div>
);
