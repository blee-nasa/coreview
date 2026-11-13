import { Timeline } from "@components/Timeline";

const ITEMS = [
  { key: 1, label: "Initial submission", date: "Aug 12, 2026, 2:21 PM" },
  { key: 2, label: "Sent to first reviewer", date: "Nov 10, 2026, 2:17 PM" },
  { key: 3, label: "Sent to final reviewer", date: "Nov 10, 2026, 2:19 PM", current: true },
  { key: 4, label: "Due", date: "Nov 20, 2026", pending: true },
];

export const TimelineExample = () => (
  <div className="item">
    <h3>&lt;Timeline /&gt;</h3>
    <div className="column">
      <Timeline items={ITEMS} />
      <Timeline items={null} loadingLabel="Loading timeline" skeletonItems={2} />
    </div>
  </div>
);
