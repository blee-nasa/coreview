import { Fieldset } from "@components/Fieldset";
import { TextField } from "@components/TextField";

export const FieldsetExample = () => (
  <div className="item">
    <h3>&lt;Fieldset /&gt;</h3>
    <div className="column">
      <Fieldset legend="Conference">
        <TextField label="Name" />
        <TextField label="Date" type="date" />
      </Fieldset>
      <Fieldset legend="Disabled" disabled>
        <TextField label="Name" />
        <TextField label="Location" />
      </Fieldset>
    </div>
  </div>
);
