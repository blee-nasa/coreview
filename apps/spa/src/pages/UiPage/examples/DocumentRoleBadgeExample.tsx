import { DocumentRoleBadge } from "@components/DocumentRoleBadge";

export const DocumentRoleBadgeExample = () => (
  <div className="item">
    <h3>&lt;DocumentRoleBadge /&gt;</h3>
    <div className="row">
      <DocumentRoleBadge role="first" />
      <DocumentRoleBadge role="ed. chair" />
      <DocumentRoleBadge role="ed. member" />
      <DocumentRoleBadge role="final" />
      <DocumentRoleBadge role="SRG-mgmt" />
    </div>
  </div>
);
