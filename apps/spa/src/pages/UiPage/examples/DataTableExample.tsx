import { Card } from "@components/Card";
import { DataTable, type DataTableColumn } from "@components/DataTable";
import { DocumentRoleBadge } from "@components/DocumentRoleBadge";

interface Person {
  role: string;
  name: string;
  email: string;
}

const PEOPLE: Person[] = [
  { role: "contact", name: "Cid Highwind", email: "cid@example.com" },
  { role: "first", name: "Tifa Lockhart", email: "tifa@example.com" },
];

const COLUMNS: DataTableColumn<Person>[] = [
  { key: "role", header: "Role", render: ({ role }) => <DocumentRoleBadge role={role} />, skeleton: "pill" },
  { key: "name", header: "Name", render: ({ name }) => name, wrap: true },
  { key: "email", header: "Email", render: ({ email }) => email },
];

export const DataTableExample = () => (
  <div className="item">
    <h3>&lt;DataTable /&gt;</h3>
    <Card className="wide">
      <DataTable label="Example people" columns={COLUMNS} rows={PEOPLE} rowKey={({ email }) => email} />
    </Card>
    <Card className="wide">
      <DataTable label="Example people" columns={COLUMNS} rows={[]} rowKey={({ email }) => email} empty="No people listed." />
    </Card>
    <Card className="wide">
      <DataTable label="Example people" loadingLabel="Loading people" columns={COLUMNS} rows={null} rowKey={({ email }) => email} skeletonRows={2} />
    </Card>
  </div>
);
