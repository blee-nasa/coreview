import { Badge } from "@components/Badge";

export const BadgeExample = () => (
  <div className="item">
    <h3>&lt;Badge /&gt;</h3>
    <div className="row">
      <Badge text="Submitted" color="#0b3d91" />
      <Badge text="Approved" color="var(--color-success)" />
      <Badge text="Pending" color="goldenrod" />
      <Badge text="Returned" color="var(--color-error)" />
    </div>
  </div>
);
