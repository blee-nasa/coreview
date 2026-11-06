import "./UiPage.css";
import { Badge } from "@components/Badge";
import { Button } from "@components/Button";
import { Card } from "@components/Card";
import { Checkbox } from "@components/Checkbox";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { DocumentIcon } from "@components/DocumentIcon";
import { DocumentTable, DocumentTableSkeleton } from "@components/DocumentTable";
import { DocumentRoleBadge } from "@components/DocumentRoleBadge";
import { DocumentStatusBadge } from "@components/DocumentStatusBadge";
import { DocumentTypeBadge } from "@components/DocumentTypeBadge";
import { Link } from "@components/Link";
import { NasaMeatball } from "@components/NasaMeatball";
import { TextField } from "@components/TextField";
import { Tooltip } from "@components/Tooltip";
import { useToasts } from "@contexts";
import { useState } from "react";
export const UiPage = () => {
  const { addToast } = useToasts();
  const [isValid, setIsValid] = useState<boolean | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const validityLabel = isValid === undefined ? "Neutral" : isValid ? "Valid" : "Invalid";
  const cycleValidity = () => setIsValid((v) => (v === undefined ? true : v ? false : undefined));
  return (
    <div className={"UiPage"}>
      <h1>UI Primitives</h1>
      <div className="item">
        <h3>&lt;DocumentIcon /&gt;</h3>
        <div className="row">
          <span title="Default document"><DocumentIcon aria-label="Default document" /></span>
          <span title="Journal Article"><DocumentIcon type="Journal_article" aria-label="Journal Article" /></span>
          <span title="Conference Presentation"><DocumentIcon type="Conf_presentation" aria-label="Conference Presentation" /></span>
          <span title="Video"><DocumentIcon type="Video" aria-label="Video" /></span>
          <span title="Book"><DocumentIcon type="Book" aria-label="Book" /></span>
          <span title="Website"><DocumentIcon type="Website" aria-label="Website" /></span>
        </div>
      </div>
      <div className="item">
        <h3>&lt;Badge /&gt;</h3>
        <div className="row">
          <Badge text="Submitted" color="#0b3d91" />
          <Badge text="Approved" color="var(--color-success)" />
          <Badge text="Pending" color="goldenrod" />
          <Badge text="Returned" color="var(--color-error)" />
        </div>
      </div>
      <div className="item">
        <h3>&lt;DocumentStatusBadge /&gt;</h3>
        <div className="row">
          <DocumentStatusBadge status="Submitted" />
          <DocumentStatusBadge status="First branch" />
          <DocumentStatusBadge status="Final branch" />
          <DocumentStatusBadge status="Completed" />
        </div>
      </div>
      <div className="item">
        <h3>&lt;DocumentTypeBadge /&gt;</h3>
        <div className="row">
          <DocumentTypeBadge type="TM" />
          <DocumentTypeBadge type="Journal_article" />
          <DocumentTypeBadge type="Conf_paper" />
          <DocumentTypeBadge type="Other" />
        </div>
      </div>
      <div className="item">
        <h3>&lt;DocumentRoleBadge /&gt;</h3>
        <div className="row">
          <DocumentRoleBadge role="first" />
          <DocumentRoleBadge role="ed. chair" />
          <DocumentRoleBadge role="ed. member" />
          <DocumentRoleBadge role="final" />
          <DocumentRoleBadge role="SRG-mgmt" />
        </div>
      </div>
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
        <h3>&lt;Tooltip /&gt;</h3>
        <div className="row">
          <Tooltip message="Account deletion is temporarily unavailable.">
            <Button variant="destructive" disabled>Delete account</Button>
          </Tooltip>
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
        <h3>&lt;ConfirmDialog /&gt;</h3>
        <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
        {dialogOpen && (
          <ConfirmDialog
            title="Confirm action"
            confirmLabel="Confirm"
            onConfirm={() => setDialogOpen(false)}
            onCancel={() => setDialogOpen(false)}
          >
            <p>Are you sure you want to continue?</p>
          </ConfirmDialog>
        )}
      </div>
      <div className="item">
        <h3>&lt;DocumentTable /&gt;</h3>
        <DocumentTable />
      </div>
      <div className="item">
        <h3>&lt;DocumentTableSkeleton /&gt;</h3>
        <DocumentTableSkeleton />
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
          <TextField label="Loading" value="" loading />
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
