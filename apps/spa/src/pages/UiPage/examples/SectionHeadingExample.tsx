import { Files, History } from "lucide-react";
import { SectionHeading } from "@components/SectionHeading";

export const SectionHeadingExample = () => (
  <div className="item">
    <h3>&lt;SectionHeading /&gt;</h3>
    <div className="column">
      <SectionHeading level={3} icon={Files} count={4}>My Submissions</SectionHeading>
      <SectionHeading level={3} icon={History}>Timeline</SectionHeading>
    </div>
  </div>
);
