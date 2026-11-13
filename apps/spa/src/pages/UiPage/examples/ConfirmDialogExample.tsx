import { useState } from "react";
import { Button } from "@components/Button";
import { ConfirmDialog } from "@components/ConfirmDialog";

export const ConfirmDialogExample = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [singleActionOpen, setSingleActionOpen] = useState(false);

  return (
    <div className="item">
      <h3>&lt;ConfirmDialog /&gt;</h3>
      <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
      <Button onClick={() => setSingleActionOpen(true)}>Open single-action dialog</Button>
      {singleActionOpen && (
        <ConfirmDialog
          title="Welcome"
          role="dialog"
          confirmVariant="primary"
          confirmLabel="Got it"
          showCancel={false}
          onConfirm={() => setSingleActionOpen(false)}
          onCancel={() => setSingleActionOpen(false)}
        >
          <p>Welcome to CoReview.</p>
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
