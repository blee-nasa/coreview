import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { IconButton } from "@components/IconButton";

export const IconButtonExample = () => (
  <div className="item">
    <h3>&lt;IconButton /&gt;</h3>
    <div className="row">
      <IconButton icon={ArrowUp} label="Move up" />
      <IconButton icon={ArrowDown} label="Move down" disabled />
      <IconButton icon={Trash2} label="Remove" variant="destructive" />
    </div>
  </div>
);
