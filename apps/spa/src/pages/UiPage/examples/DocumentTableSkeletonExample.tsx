import { DocumentTableSkeleton } from "@components/DocumentTable";

export const DocumentTableSkeletonExample = () => (
  <div className="item">
    <h3>&lt;DocumentTableSkeleton /&gt;</h3>
    <DocumentTableSkeleton />
    <DocumentTableSkeleton fields={["stage", "category", "title", "lastRevised", "dueDate", "delete"]} compact />
  </div>
);
