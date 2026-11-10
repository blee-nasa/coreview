import { useState } from "react";
import { Button } from "@components/Button";
import { Link } from "@components/Link";
import { TextField } from "@components/TextField";

export const TextFieldExample = () => {
  const [isValid, setIsValid] = useState<boolean | undefined>(undefined);
  const validityLabel = isValid === undefined ? "Neutral" : isValid ? "Valid" : "Invalid";
  const cycleValidity = () => setIsValid((v) => (v === undefined ? true : v ? false : undefined));

  return (
    <div className="item">
      <h3>&lt;TextField /&gt;</h3>
      <div className="column">
        <TextField label="Email" type="email" placeholder="name@example.com" labelEnd={<Link to="/ui">Sign up</Link>} />
        <TextField label="Password" type="password" labelEnd={<Link to="/ui">Forgot password?</Link>} />
        <div className="rowEnd">
          <TextField label={validityLabel} isValid={isValid} />
          <Button variant="secondary" onClick={cycleValidity}>
            Toggle
          </Button>
        </div>
        <TextField label="Date" type="date" />
        <TextField label="Disabled" value="Read only while submitting" disabled />
        <TextField label="Loading" value="" loading />
      </div>
    </div>
  );
};
