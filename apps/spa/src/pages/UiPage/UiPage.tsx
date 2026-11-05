import "./UiPage.css";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { Checkbox } from "@components/Checkbox";
import { DocumentTable } from "@components/DocumentTable";
import { Link } from "@components/Link";
import { NasaMeatball } from "@components/NasaMeatball";
import { TextField } from "@components/TextField";
import { useToasts } from "@contexts";
import { useState } from "react";
export const UiPage = () => {
  const { addToast } = useToasts();
  const [isValid, setIsValid] = useState<boolean | undefined>(undefined);
  const validityLabel = isValid === undefined ? "Neutral" : isValid ? "Valid" : "Invalid";
  const cycleValidity = () => setIsValid((v) => (v === undefined ? true : v ? false : undefined));
  return (
    <div className={"UiPage"}>
      <h1>UI Primitives</h1>
      <div className={"item"}>
        <h3>&lt;Button /&gt;</h3>
        <div className="row">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="destructive">Destructive</Button>
          <Button disabled>Disabled</Button>
        </div>
      </div>
      <div className="item">
        <h3>&lt;Link /&gt;</h3>
        <Link to="/ui">Sample Link</Link>
      </div>
      <div className="item">
        <h3>&lt;Card /&gt;</h3>
        <Card>A card with a rounded border, white background, and drop shadow.</Card>
      </div>
      <div className="item">
        <h3>&lt;DocumentTable /&gt;</h3>
        <DocumentTable />
      </div>
      <div className="item">
        <h3>&lt;Checkbox /&gt;</h3>
        <div className="row">
          <Checkbox>Checkbox</Checkbox>
          <Checkbox disabled>Disabled</Checkbox>
        </div>
      </div>
      <div className="item">
        <h3>&lt;TextField /&gt;</h3>
        <div className="column">
          <TextField label="Email" type="email" labelEnd={<Link to="/ui">Sign up</Link>} />
          <TextField label="Password" type="password" labelEnd={<Link to="/ui">Forgot password?</Link>} />
          <div className="rowEnd">
            <TextField label={validityLabel} isValid={isValid} />
            <Button variant="secondary" onClick={cycleValidity}>
              Toggle
            </Button>
          </div>
          <TextField label="Disabled" value="Read only while submitting" disabled />
        </div>
      </div>
      <div className="item">
        <h3>&lt;NasaMeatball /&gt;</h3>
        <NasaMeatball />
      </div>
      <div className="item">
        <h3>&lt;Toast /&gt;</h3>
        <div className="row">
          <Button onClick={() => addToast("info", "Info toast")}>
            Info Toast
          </Button>
          <Button onClick={() => addToast("success", "Success toast")}>
            Success Toast
          </Button>
          <Button onClick={() => addToast("warning", "Warning toast")}>
            Warning Toast
          </Button>
          <Button onClick={() => addToast("error", "Error toast")}>
            Error Toast
          </Button>
        </div>
      </div>
    </div>
  );
};
