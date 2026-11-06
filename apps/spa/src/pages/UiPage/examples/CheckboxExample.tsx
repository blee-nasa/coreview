import { Checkbox } from "@components/Checkbox";

export const CheckboxExample = () => (
  <div className="item">
    <h3>&lt;Checkbox /&gt;</h3>
    <div className="row">
      <Checkbox>Checkbox</Checkbox>
      <Checkbox disabled>Disabled</Checkbox>
    </div>
  </div>
);
