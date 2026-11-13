import { Inbox } from "lucide-react";
import { Card } from "@components/Card";
import { EmptyState } from "@components/EmptyState";

export const EmptyStateExample = () => (
  <div className="item">
    <h3>&lt;EmptyState /&gt;</h3>
    <Card>
      <EmptyState icon={Inbox}>
        <p>No documents found.</p>
      </EmptyState>
    </Card>
  </div>
);
