import { useState } from "react";
import { ChevronRight, Download, Import, LoaderCircle, Trash2 } from "lucide-react";
import { Button } from "@components/Button";

export const ButtonExample = () => {
  const [pressed, setPressed] = useState(false);
  return (
    <div className="item">
      <h3>&lt;Button /&gt;</h3>
      <div className="row">
        <Button><Download size={16} aria-hidden="true" />Primary</Button>
        <Button variant="secondary"><Import size={16} aria-hidden="true" />Secondary</Button>
        <Button variant="destructive"><Trash2 size={16} aria-hidden="true" />Destructive</Button>
        <Button disabled><LoaderCircle size={16} aria-hidden="true" />Disabled</Button>
        <Button variant="secondary">Next<ChevronRight size={16} aria-hidden="true" /></Button>
        <Button aria-pressed={pressed} variant={pressed ? "primary" : "secondary"} onClick={() => setPressed(!pressed)}>Toggle</Button>
      </div>
    </div>
  );
};
