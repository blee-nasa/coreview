import { useState } from "react";
import { Button } from "@components/Button";

export const ButtonExample = () => {
  const [pressed, setPressed] = useState(false);
  return (
    <div className="item">
      <h3>&lt;Button /&gt;</h3>
      <div className="row">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="destructive">Destructive</Button>
        <Button disabled>Disabled</Button>
        <Button aria-pressed={pressed} variant={pressed ? "primary" : "secondary"} onClick={() => setPressed(!pressed)}>Toggle</Button>
      </div>
    </div>
  );
};
