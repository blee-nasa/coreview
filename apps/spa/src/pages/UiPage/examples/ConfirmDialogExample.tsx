import { useState } from "react";
import { Button } from "@components/Button";
import { ConfirmDialog } from "@components/ConfirmDialog";
import { Select } from "@components/Select";

export const ConfirmDialogExample = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [singleActionOpen, setSingleActionOpen] = useState(false);
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);
  const [choice, setChoice] = useState("");

  return (
    <div className="item">
      <h3>&lt;ConfirmDialog /&gt;</h3>
      <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
      <Button onClick={() => setSingleActionOpen(true)}>Open single-action dialog</Button>
      {singleActionOpen && (
        <ConfirmDialog
          className="exampleDialog"
          title="Welcome"
          role="dialog"
          confirmVariant="primary"
          confirmLabel="Got it"
          showCancel={false}
          onConfirm={() => setSingleActionOpen(false)}
          onCancel={() => setSingleActionOpen(false)}
        >
          <p>Welcome to CoReview.</p>
          <div ref={setPortalContainer}>
            <Select
              label="Document"
              placeholder="Select a document"
              options={[{ value: "sample", label: "Sample document" }]}
              value={choice}
              onChange={setChoice}
              searchable
              portalContainer={portalContainer ?? undefined}
            />
          </div>
        </ConfirmDialog>
      )}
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
  );
};
