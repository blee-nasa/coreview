import { CircleCheck, LoaderCircle, OctagonAlert } from "lucide-react";
import { Notice } from "@components/Notice";

export const NoticeExample = () => (
  <div className="item">
    <h3>&lt;Notice /&gt;</h3>
    <div className="column">
      <Notice message="Changes saved" icon={CircleCheck} variant="success" />
      <Notice message="Unable to save changes" icon={OctagonAlert} variant="error" />
      <Notice message="Saving changes" icon={LoaderCircle} variant="loading" />
    </div>
  </div>
);
