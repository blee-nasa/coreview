import { CircleCheck, CircleX } from "lucide-react";
import { Notice } from "@components/Notice";

export const NoticeExample = () => (
  <div className="item">
    <h3>&lt;Notice /&gt;</h3>
    <div className="column">
      <Notice message="Changes saved" icon={CircleCheck} />
      <Notice message="Unable to save changes" icon={CircleX} variant="error" />
    </div>
  </div>
);
