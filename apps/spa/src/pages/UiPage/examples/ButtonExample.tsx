import { Button } from "@components/Button";

export const ButtonExample = () => (
  <div className="item">
    <h3>&lt;Button /&gt;</h3>
    <div className="row">
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="destructive">Destructive</Button>
      <Button disabled>Disabled</Button>
    </div>
  </div>
);
