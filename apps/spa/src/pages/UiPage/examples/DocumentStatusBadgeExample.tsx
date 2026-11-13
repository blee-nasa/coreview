import { DocumentStatusBadge } from "@components/DocumentStatusBadge";

export const DocumentStatusBadgeExample = () => (
  <div className="item">
    <h3>&lt;DocumentStatusBadge /&gt;</h3>
    <div className="row">
      <DocumentStatusBadge status="Submitted" />
      <DocumentStatusBadge status="First branch" />
      <DocumentStatusBadge status="Final branch" />
      <DocumentStatusBadge status="Completed" />
    </div>
    <div className="row">
      <DocumentStatusBadge status="Submitted" compact />
      <DocumentStatusBadge status="First branch" compact />
      <DocumentStatusBadge status="Final branch" compact />
      <DocumentStatusBadge status="Completed" compact />
    </div>
  </div>
);
