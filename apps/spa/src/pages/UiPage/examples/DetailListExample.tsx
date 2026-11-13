import { Card } from "@components/Card";
import { DetailList } from "@components/DetailList";

const ITEMS = [
  { label: "Submitted", value: "Aug 12, 2026, 2:21 PM" },
  { label: "Due date", value: "Nov 20, 2026" },
  { label: "WBS", value: "" },
  { label: "Notes", value: "Notes span every column.", wide: true },
];

export const DetailListExample = () => (
  <div className="item">
    <h3>&lt;DetailList /&gt;</h3>
    <Card className="wide">
      <DetailList items={ITEMS} />
    </Card>
    <Card className="wide">
      <DetailList items={ITEMS} emptyValue="Not set" />
    </Card>
    <Card className="wide">
      <DetailList items={ITEMS.slice(0, 3)} loading />
    </Card>
  </div>
);
