import { DocumentTypeBadge } from "@components/DocumentTypeBadge";

export const DocumentTypeBadgeExample = () => (
  <div className="item">
    <h3>&lt;DocumentTypeBadge /&gt;</h3>
    <div className="row">
      <DocumentTypeBadge type="TM" />
      <DocumentTypeBadge type="Journal_article" />
      <DocumentTypeBadge type="Conf_paper" />
      <DocumentTypeBadge type="Other" />
    </div>
  </div>
);
