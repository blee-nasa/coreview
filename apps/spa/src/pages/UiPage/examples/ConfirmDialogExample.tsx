import { useState } from "react";
import { Button } from "@components/Button";
import { ConfirmDialog } from "@components/ConfirmDialog";

export const ConfirmDialogExample = () => {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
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
  );
};
