import { Button } from "@components/Button";
import { Tooltip } from "@components/Tooltip";

export const TooltipExample = () => (
  <div className="item">
    <h3>&lt;Tooltip /&gt;</h3>
    <div className="row">
      <Tooltip message="Account deletion is temporarily unavailable.">
        <Button variant="destructive" disabled>Delete account</Button>
      </Tooltip>
    </div>
  </div>
);
