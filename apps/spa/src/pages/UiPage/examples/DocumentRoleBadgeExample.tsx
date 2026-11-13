import { DocumentRoleBadge } from "@components/DocumentRoleBadge";

export const DocumentRoleBadgeExample = () => (
  <div className="item">
    <h3>&lt;DocumentRoleBadge /&gt;</h3>
    <div className="row">
      <DocumentRoleBadge role="contact" />
      <DocumentRoleBadge role="first" />
      <DocumentRoleBadge role="ed. chair" />
      <DocumentRoleBadge role="ed. member" />
      <DocumentRoleBadge role="final" />
      <DocumentRoleBadge role="SRG-mgmt" />
    </div>
    <div className="row">
      <DocumentRoleBadge role="contact" compact />
      <DocumentRoleBadge role="first" compact />
      <DocumentRoleBadge role="ed. chair" compact />
      <DocumentRoleBadge role="ed. member" compact />
      <DocumentRoleBadge role="final" compact />
      <DocumentRoleBadge role="SRG-mgmt" compact />
    </div>
  </div>
);
